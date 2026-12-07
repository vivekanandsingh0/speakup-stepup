import type { Payload } from 'payload';
import { type StoredEnquiryDoc, processSingleEnquiry } from './crmWorker';
import { checkRateLimit, detectDeviceType, extractClientIp, verifyTurnstileToken } from './security';
import { validateAndNormalizeEnquiry } from './validation';

export interface IngestResult {
  ok: boolean;
  status: number;
  reference?: string;
  duplicateOf?: string | null;
  error?: string;
  fieldErrors?: Record<string, string>;
}

async function nextSequentialReference(payload: Payload): Promise<string> {
  const year = new Date().getUTCFullYear();
  try {
    // Atomic Postgres sequence for collision-free sequential references (SUSU-2026-000001)
    const db = payload.db as unknown as {
      pool?: { query: (sql: string) => Promise<{ rows: Array<{ seq: string }> }> };
    };
    if (db?.pool?.query) {
      await db.pool.query('CREATE SEQUENCE IF NOT EXISTS enquiries_ref_seq START 1');
      const result = await db.pool.query("SELECT nextval('enquiries_ref_seq')::text AS seq");
      const seqNum = Number(result.rows?.[0]?.seq || 1);
      return `SUSU-${year}-${String(seqNum).padStart(6, '0')}`;
    }
  } catch (err) {
    console.warn('[enquiries] sequence fallback:', err);
  }
  const suffix = String(Date.now()).slice(-6);
  return `SUSU-${year}-${suffix}`;
}

export async function ingestEnquiry(
  payload: Payload,
  rawBody: unknown,
  headers: Headers
): Promise<IngestResult> {
  const ip = extractClientIp(headers);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return {
      ok: false,
      status: 429,
      error: 'Too many submissions from your connection. Please wait a bit or message us on WhatsApp.'
    };
  }

  const validation = validateAndNormalizeEnquiry(rawBody);
  if (!validation.ok) {
    return {
      ok: false,
      status: 400,
      error: validation.error,
      fieldErrors: validation.fieldErrors
    };
  }

  const data = validation.data;

  // Silent honeypot ack without forwarding to CRM (§8.4)
  if (data.honeypotHit) {
    const spamRef = await nextSequentialReference(payload);
    return {
      ok: true,
      status: 200,
      reference: spamRef,
      duplicateOf: null
    };
  }

  const turnstileOk = await verifyTurnstileToken(data.turnstileToken, ip);
  if (!turnstileOk) {
    return {
      ok: false,
      status: 400,
      error: 'Bot verification failed. Please refresh the page and try again.',
      fieldErrors: { form: 'Bot verification failed.' }
    };
  }

  // Idempotency check: prevent duplicate submissions on double-click / refresh / retry
  const existingByKey = await payload.find({
    collection: 'enquiries',
    overrideAccess: true,
    limit: 1,
    where: { idempotencyKey: { equals: data.idempotencyKey } }
  });
  if (existingByKey.docs.length > 0) {
    const existing = existingByKey.docs[0] as unknown as { externalReference: string; duplicateOf?: string | null };
    return {
      ok: true,
      status: 200,
      reference: existing.externalReference,
      duplicateOf: existing.duplicateOf ?? null
    };
  }

  // 30-day repeat submission detection (§8.4)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const repeatConditions = [];
  if (data.phoneE164) repeatConditions.push({ phoneE164: { equals: data.phoneE164 } });
  if (data.email) repeatConditions.push({ email: { equals: data.email } });

  let duplicateOf: string | null = null;
  if (repeatConditions.length > 0) {
    const prior = await payload.find({
      collection: 'enquiries',
      overrideAccess: true,
      limit: 1,
      sort: '-createdAt',
      where: {
        and: [
          { createdAt: { greater_than_equal: thirtyDaysAgo } },
          { or: repeatConditions }
        ]
      }
    });
    if (prior.docs.length > 0) {
      duplicateOf = (prior.docs[0] as unknown as { externalReference: string }).externalReference;
    }
  }

  const externalReference = await nextSequentialReference(payload);
  const nowIso = new Date().toISOString();
  const deviceType = data.deviceType !== 'unknown' ? data.deviceType : detectDeviceType(headers.get('user-agent'));

  const created = await payload.create({
    collection: 'enquiries',
    overrideAccess: true,
    data: {
      externalReference,
      idempotencyKey: data.idempotencyKey,
      enquiryType: data.enquiryType,
      contactName: data.contactName,
      phoneE164: data.phoneE164,
      email: data.email,
      designation: data.designation,
      institutionName: data.institutionName,
      institutionType: data.institutionType,
      city: data.city,
      state: data.state,
      expectedLearners: data.expectedLearners,
      preferredMethod: data.preferredMethod,
      preferredTime: data.preferredTime,
      preferredDates: data.preferredDates,
      message: data.message,
      consentGiven: true,
      consentNoticeVersion: data.consentNoticeVersion,
      consentAt: nowIso,
      sourcePage: data.sourcePage,
      referrer: data.referrer,
      utmSource: data.utmSource,
      utmMedium: data.utmMedium,
      utmCampaign: data.utmCampaign,
      utmTerm: data.utmTerm,
      utmContent: data.utmContent,
      deviceType,
      duplicateOf,
      crmStatus: 'pending',
      crmAttempts: 0,
      emailStatus: 'pending',
      emailAttempts: 0
    }
  });

  // Immediate best-effort async dispatch; failures remain durable in Postgres outbox
  void processSingleEnquiry(payload, created as unknown as StoredEnquiryDoc).catch(err => {
    console.error('[enquiries] async dispatch failed:', err);
  });

  return {
    ok: true,
    status: 201,
    reference: externalReference,
    duplicateOf
  };
}

import type { Payload } from 'payload';
import { CRM_CONFIG, type CrmLeadRecord, buildCrmPayload } from './crmConfig';

export interface StoredEnquiryDoc extends CrmLeadRecord {
  id: string | number;
  crmStatus: string;
  crmAttempts: number;
  crmNextAttemptAt?: string | null;
  emailStatus?: string | null;
  emailAttempts?: number | null;
}

export interface CrmDispatchOutcome {
  status: 'synced' | 'pending' | 'needs_attention';
  httpStatus?: number;
  crmRecordId?: string;
  error?: string;
  nextAttemptAt?: string | null;
}

export function computeNextAttemptIso(attemptsAfterFailure: number): string | null {
  const idx = attemptsAfterFailure - 1;
  if (idx >= CRM_CONFIG.retryScheduleMinutes.length) return null;
  const delayMs = CRM_CONFIG.retryScheduleMinutes[idx] * 60 * 1000;
  return new Date(Date.now() + delayMs).toISOString();
}

export async function dispatchToCrm(doc: StoredEnquiryDoc): Promise<CrmDispatchOutcome> {
  const url = process.env.CRM_WEBHOOK_URL;
  const apiKey = process.env.CRM_API_KEY;
  const authHeader = process.env.CRM_AUTH_HEADER || 'Authorization';
  const authScheme = process.env.CRM_AUTH_SCHEME ?? 'Bearer';
  const timeoutMs = Number(process.env.CRM_TIMEOUT_MS || 8000);

  const nextAttempts = (doc.crmAttempts || 0) + 1;

  if (!url) {
    const nextAttemptAt = computeNextAttemptIso(nextAttempts);
    return {
      status: nextAttemptAt ? 'pending' : 'needs_attention',
      error: 'CRM_WEBHOOK_URL is not configured. Waiting for CRM credentials.',
      nextAttemptAt
    };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Idempotency-Key': doc.externalReference,
    'X-External-Reference': doc.externalReference
  };
  if (apiKey) {
    headers[authHeader] = authScheme ? `${authScheme} ${apiKey}` : apiKey;
  }

  const payloadBody = buildCrmPayload(doc);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payloadBody),
      signal: AbortSignal.timeout(timeoutMs)
    });

    if (res.ok) {
      let crmRecordId: string | undefined;
      try {
        const json = (await res.json()) as { id?: string | number; lead_id?: string | number };
        if (json?.id != null) crmRecordId = String(json.id);
        else if (json?.lead_id != null) crmRecordId = String(json.lead_id);
      } catch {
        // Empty 200/202/204 responses are valid
      }
      return {
        status: 'synced',
        httpStatus: res.status,
        crmRecordId,
        nextAttemptAt: null
      };
    }

    const errText = (await res.text().catch(() => '')).slice(0, 500);

    // 4xx payload/auth errors are not retried blindly (§8.4); mark needs_attention immediately
    if (res.status >= 400 && res.status < 500 && res.status !== 429) {
      return {
        status: 'needs_attention',
        httpStatus: res.status,
        error: `CRM rejected payload (${res.status}): ${errText || res.statusText}`,
        nextAttemptAt: null
      };
    }

    // 429 or 5xx: retry with exponential backoff
    const nextAttemptAt = computeNextAttemptIso(nextAttempts);
    return {
      status: nextAttemptAt ? 'pending' : 'needs_attention',
      httpStatus: res.status,
      error: `CRM transient error (${res.status}): ${errText || res.statusText}`,
      nextAttemptAt
    };
  } catch (err) {
    const nextAttemptAt = computeNextAttemptIso(nextAttempts);
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      status: nextAttemptAt ? 'pending' : 'needs_attention',
      error: `CRM request failed: ${msg}`,
      nextAttemptAt
    };
  }
}

export async function sendTransactionalEmail(options: {
  to: string[];
  subject: string;
  text: string;
}): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'Speak Up Step Up <hello@speakupstepup.com>';
  if (!apiKey || options.to.length === 0) {
    return { ok: false, error: 'Email provider not configured.' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from,
        to: options.to,
        subject: options.subject,
        text: options.text
      }),
      signal: AbortSignal.timeout(6000)
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return { ok: false, error: `Email error (${res.status}): ${txt.slice(0, 300)}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Email send failed' };
  }
}

export async function processSingleEnquiry(payload: Payload, doc: StoredEnquiryDoc): Promise<void> {
  const nextAttempts = (doc.crmAttempts || 0) + 1;
  const outcome = await dispatchToCrm(doc);

  await payload.update({
    collection: 'enquiries',
    id: doc.id,
    overrideAccess: true,
    data: {
      crmStatus: outcome.status,
      crmAttempts: nextAttempts,
      crmNextAttemptAt: outcome.nextAttemptAt ?? null,
      crmLastHttpStatus: outcome.httpStatus ?? null,
      crmLastError: outcome.error ?? null,
      crmRecordId: outcome.crmRecordId ?? null,
      crmSyncedAt: outcome.status === 'synced' ? new Date().toISOString() : null
    }
  });

  // Alert admin if terminal failure
  if (outcome.status === 'needs_attention') {
    const alertEmail = process.env.ALERT_EMAIL_TO;
    if (alertEmail) {
      await sendTransactionalEmail({
        to: alertEmail.split(',').map(s => s.trim()).filter(Boolean),
        subject: `[Action Required] CRM Sync Failed: ${doc.externalReference}`,
        text: `Enquiry ${doc.externalReference} (${doc.enquiryType}) could not sync to CRM.\n\nName: ${doc.contactName}\nInstitution: ${doc.institutionName || '-'}\nPhone: ${doc.phoneE164 || '-'}\nError: ${outcome.error || 'Unknown'}\n\nLog in to /admin to inspect or retry.`
      });
    }
  }

  // Backup notification email (independent channel, §8.2 #6)
  if (doc.emailStatus === 'pending') {
    let recipients: string[] = [];
    try {
      const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true });
      const raw = String(settings?.notificationEmails || settings?.contactEmail || '');
      recipients = raw.split(',').map(s => s.trim()).filter(Boolean);
    } catch {
      const fallback = process.env.ALERT_EMAIL_TO;
      if (fallback) recipients = [fallback];
    }

    const emailRes = await sendTransactionalEmail({
      to: recipients,
      subject: `New ${doc.enquiryType} enquiry: ${doc.contactName} (${doc.externalReference})`,
      text: [
        `Reference: ${doc.externalReference}`,
        `Type: ${doc.enquiryType}`,
        `Name: ${doc.contactName}`,
        `Phone: ${doc.phoneE164 || '-'}`,
        `Email: ${doc.email || '-'}`,
        `Institution: ${doc.institutionName || '-'} (${doc.institutionType || '-'})`,
        `Location: ${doc.city || '-'}, ${doc.state || '-'}`,
        `Designation: ${doc.designation || '-'}`,
        `Expected learners: ${doc.expectedLearners || '-'}`,
        `Preferred contact: ${doc.preferredMethod || '-'} / ${doc.preferredTime || '-'} / ${doc.preferredDates || '-'}`,
        `Message: ${doc.message || '-'}`,
        `Duplicate of: ${doc.duplicateOf || 'None'}`,
        `Source page: ${doc.sourcePage}`
      ].join('\n')
    });

    await payload.update({
      collection: 'enquiries',
      id: doc.id,
      overrideAccess: true,
      data: {
        emailStatus: emailRes.ok ? 'sent' : process.env.RESEND_API_KEY ? 'failed' : 'skipped',
        emailAttempts: (doc.emailAttempts || 0) + 1,
        emailLastError: emailRes.error ?? null,
        emailSentAt: emailRes.ok ? new Date().toISOString() : null
      }
    });
  }
}

export async function processPendingOutbox(payload: Payload, limit = 25): Promise<{ processed: number }> {
  const nowIso = new Date().toISOString();
  const res = await payload.find({
    collection: 'enquiries',
    overrideAccess: true,
    limit,
    where: {
      and: [
        { crmStatus: { equals: 'pending' } },
        {
          or: [
            { crmNextAttemptAt: { exists: false } },
            { crmNextAttemptAt: { less_than_equal: nowIso } }
          ]
        }
      ]
    }
  });

  let processed = 0;
  for (const doc of res.docs) {
    await processSingleEnquiry(payload, doc as unknown as StoredEnquiryDoc);
    processed++;
  }
  return { processed };
}

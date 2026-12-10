import type { Payload } from 'payload';
import { CRM_CONFIG, type CrmLeadRecord, buildCrmPayload } from './crmConfig';
import { HubspotApiError, syncEnquiryToHubspot } from './hubspotClient';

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
  authAlertRequired?: boolean;
}

export function computeNextAttemptIso(attemptsAfterFailure: number, minDelayMs = 0): string | null {
  const idx = attemptsAfterFailure - 1;
  if (idx >= CRM_CONFIG.retryScheduleMinutes.length) return null;
  const delayMs = Math.max(CRM_CONFIG.retryScheduleMinutes[idx] * 60 * 1000, minDelayMs);
  return new Date(Date.now() + delayMs).toISOString();
}

export function resolveCrmProvider(): 'hubspot' | 'webhook' {
  const explicit = process.env.CRM_PROVIDER?.trim().toLowerCase();
  if (explicit === 'hubspot' || explicit === 'webhook') return explicit;
  if (process.env.HUBSPOT_PRIVATE_APP_TOKEN?.trim()) return 'hubspot';
  return 'webhook';
}

function classifyHttpFailure(
  statusCode: number,
  detail: string,
  nextAttempts: number,
  retryAfterMs = 0
): CrmDispatchOutcome {
  // 401/403 token expiry or missing scopes (§8.4, CRM-6): hold queue as pending and alert immediately
  if (statusCode === 401 || statusCode === 403) {
    return {
      status: 'pending',
      httpStatus: statusCode,
      error: `CRM authentication failed (${statusCode}): ${detail}`,
      nextAttemptAt: computeNextAttemptIso(Math.min(nextAttempts, 4)) ?? new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      authAlertRequired: true
    };
  }

  // Other 4xx payload/schema rejections are not retried blindly (§8.4)
  if (statusCode >= 400 && statusCode < 500 && statusCode !== 429) {
    return {
      status: 'needs_attention',
      httpStatus: statusCode,
      error: `CRM rejected payload (${statusCode}): ${detail}`,
      nextAttemptAt: null
    };
  }

  // 429 or 5xx: retry with exponential backoff
  const nextAttemptAt = computeNextAttemptIso(nextAttempts, retryAfterMs);
  return {
    status: nextAttemptAt ? 'pending' : 'needs_attention',
    httpStatus: statusCode,
    error: `CRM transient error (${statusCode}): ${detail}`,
    nextAttemptAt
  };
}

export async function dispatchToHubspot(
  doc: StoredEnquiryDoc,
  fetchImpl?: typeof fetch
): Promise<CrmDispatchOutcome> {
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN?.trim();
  const nextAttempts = (doc.crmAttempts || 0) + 1;

  if (!token || token.startsWith('pat-replace-')) {
    const nextAttemptAt = computeNextAttemptIso(nextAttempts);
    return {
      status: nextAttemptAt ? 'pending' : 'needs_attention',
      error: 'HUBSPOT_PRIVATE_APP_TOKEN is not configured. Waiting for HubSpot Private App token.',
      nextAttemptAt
    };
  }

  try {
    const result = await syncEnquiryToHubspot(doc, {
      token,
      createDealForDemo: process.env.HUBSPOT_CREATE_DEAL !== 'false',
      dealPipeline: process.env.HUBSPOT_DEAL_PIPELINE || 'default',
      dealStage: process.env.HUBSPOT_DEAL_STAGE || 'appointmentscheduled',
      fetchImpl
    });
    return {
      status: 'synced',
      httpStatus: 200,
      crmRecordId: result.contactId,
      nextAttemptAt: null
    };
  } catch (err) {
    if (err instanceof HubspotApiError) {
      return classifyHttpFailure(err.status, err.body, nextAttempts, err.retryAfterMs);
    }
    const nextAttemptAt = computeNextAttemptIso(nextAttempts);
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      status: nextAttemptAt ? 'pending' : 'needs_attention',
      error: `HubSpot request failed: ${msg}`,
      nextAttemptAt
    };
  }
}

export async function dispatchToCrm(doc: StoredEnquiryDoc): Promise<CrmDispatchOutcome> {
  if (resolveCrmProvider() === 'hubspot') {
    return dispatchToHubspot(doc);
  }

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
    return classifyHttpFailure(res.status, errText || res.statusText, nextAttempts);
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

  // Alert admin if terminal failure or CRM auth expiry/revocation (§8.3 CRM-6, §8.4)
  if (outcome.status === 'needs_attention' || outcome.authAlertRequired) {
    const alertEmail = process.env.ALERT_EMAIL_TO;
    if (alertEmail) {
      const subject = outcome.authAlertRequired
        ? `[Urgent] CRM Authentication Failed (${outcome.httpStatus}): Queue Held`
        : `[Action Required] CRM Sync Failed: ${doc.externalReference}`;
      await sendTransactionalEmail({
        to: alertEmail.split(',').map(s => s.trim()).filter(Boolean),
        subject,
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

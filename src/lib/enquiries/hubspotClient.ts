import {
  type CrmLeadRecord,
  CRM_CONFIG,
  HUBSPOT_CUSTOM_CONTACT_PROPERTIES,
  buildHubspotContactProperties,
  buildHubspotNoteBody
} from './crmConfig';

const HUBSPOT_API_BASE = 'https://api.hubapi.com';

// HubSpot-defined numeric association IDs from Notes (v3 inline associations)
const NOTE_TO_CONTACT_ASSOC = 202;
const NOTE_TO_COMPANY_ASSOC = 190;
const NOTE_TO_DEAL_ASSOC = 214;

export interface HubspotClientOptions {
  token: string;
  timeoutMs?: number;
  createDealForDemo?: boolean;
  dealPipeline?: string;
  dealStage?: string;
  fetchImpl?: typeof fetch;
}

export class HubspotApiError extends Error {
  status: number;
  body: string;
  retryAfterMs?: number;

  constructor(status: number, body: string, retryAfterMs?: number) {
    super(`HubSpot API error (${status}): ${body.slice(0, 350)}`);
    this.name = 'HubspotApiError';
    this.status = status;
    this.body = body;
    this.retryAfterMs = retryAfterMs;
  }
}

async function hsRequest<T>(
  opts: HubspotClientOptions,
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
  const fetchFn = opts.fetchImpl ?? fetch;
  const timeoutMs = opts.timeoutMs ?? Number(process.env.CRM_TIMEOUT_MS || 8000);

  const res = await fetchFn(`${HUBSPOT_API_BASE}${path}`, {
    method: init.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${opts.token}`,
      'Content-Type': 'application/json'
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(timeoutMs)
  });

  if (!res.ok) {
    const errBody = (await res.text().catch(() => '')).slice(0, 600);
    const retryHeader = res.headers.get('retry-after');
    const retrySec = retryHeader ? Number(retryHeader) : NaN;
    const retryAfterMs = Number.isFinite(retrySec) && retrySec > 0 ? retrySec * 1000 : undefined;
    throw new HubspotApiError(res.status, errBody || res.statusText, retryAfterMs);
  }

  if (res.status === 204) return {} as T;
  return (await res.json()) as T;
}

/**
 * Ensures the 5 SUSU custom contact properties exist in HubSpot.
 * Idempotent: treats 409 Conflict (already exists) as success.
 */
export async function ensureHubspotContactProperties(opts: HubspotClientOptions): Promise<{
  created: string[];
  existing: string[];
}> {
  const existingSet = new Set<string>();
  const existingRes = await hsRequest<{ results?: Array<{ name: string }> }>(
    opts,
    '/crm/v3/properties/contacts'
  );
  for (const prop of existingRes.results ?? []) {
    existingSet.add(prop.name);
  }

  const created: string[] = [];
  const existing: string[] = [];

  for (const prop of HUBSPOT_CUSTOM_CONTACT_PROPERTIES) {
    if (existingSet.has(prop.name)) {
      existing.push(prop.name);
      continue;
    }
    try {
      await hsRequest(opts, '/crm/v3/properties/contacts', {
        method: 'POST',
        body: prop
      });
      created.push(prop.name);
    } catch (err) {
      if (err instanceof HubspotApiError && err.status === 409) {
        existing.push(prop.name);
      } else {
        throw err;
      }
    }
  }

  return { created, existing };
}

async function upsertContact(doc: CrmLeadRecord, opts: HubspotClientOptions): Promise<string> {
  const properties = buildHubspotContactProperties(doc);
  const body = {
    inputs: [
      {
        id: doc.externalReference,
        idProperty: 'susu_external_reference',
        properties
      }
    ]
  };

  try {
    const res = await hsRequest<{ results?: Array<{ id: string }> }>(
      opts,
      '/crm/v3/objects/contacts/batch/upsert',
      { method: 'POST', body }
    );
    const id = res.results?.[0]?.id;
    if (!id) throw new HubspotApiError(502, 'HubSpot upsert succeeded without returning contact ID.');
    return String(id);
  } catch (err) {
    // Self-heal once if custom properties have not been provisioned yet
    if (
      err instanceof HubspotApiError &&
      err.status === 400 &&
      err.body.includes('susu_external_reference')
    ) {
      await ensureHubspotContactProperties(opts);
      const retryRes = await hsRequest<{ results?: Array<{ id: string }> }>(
        opts,
        '/crm/v3/objects/contacts/batch/upsert',
        { method: 'POST', body }
      );
      const id = retryRes.results?.[0]?.id;
      if (!id) throw new HubspotApiError(502, 'HubSpot upsert succeeded without returning contact ID.');
      return String(id);
    }
    throw err;
  }
}

async function findOrCreateCompanyAndLink(
  doc: CrmLeadRecord,
  contactId: string,
  opts: HubspotClientOptions
): Promise<string | null> {
  if (!doc.institutionName) return null;
  const companyName = doc.institutionName.trim().slice(0, CRM_CONFIG.fieldLimits.institutionName);
  if (!companyName) return null;

  let companyId: string | null = null;
  const searchRes = await hsRequest<{ results?: Array<{ id: string }> }>(
    opts,
    '/crm/v3/objects/companies/search',
    {
      method: 'POST',
      body: {
        filterGroups: [
          {
            filters: [{ propertyName: 'name', operator: 'EQ', value: companyName }]
          }
        ],
        limit: 1
      }
    }
  );

  if (searchRes.results?.length) {
    companyId = String(searchRes.results[0].id);
  } else {
    const props: Record<string, string> = { name: companyName };
    if (doc.city) props.city = doc.city.slice(0, CRM_CONFIG.fieldLimits.city);
    if (doc.state) props.state = doc.state.slice(0, 100);
    const created = await hsRequest<{ id: string }>(opts, '/crm/v3/objects/companies', {
      method: 'POST',
      body: { properties: props }
    });
    companyId = String(created.id);
  }

  await hsRequest(
    opts,
    `/crm/v4/objects/contacts/${encodeURIComponent(contactId)}/associations/default/companies/${encodeURIComponent(companyId)}`,
    { method: 'PUT' }
  );

  return companyId;
}

async function ensureDemoDeal(
  doc: CrmLeadRecord,
  contactId: string,
  companyId: string | null,
  opts: HubspotClientOptions
): Promise<string | null> {
  if (doc.enquiryType !== 'demo' || opts.createDealForDemo === false) return null;

  const dealName = `${doc.institutionName || doc.contactName} — Demo (${doc.externalReference})`;

  // Idempotency guard: check if a deal with this external reference already exists
  const existing = await hsRequest<{ results?: Array<{ id: string }> }>(
    opts,
    '/crm/v3/objects/deals/search',
    {
      method: 'POST',
      body: {
        filterGroups: [
          {
            filters: [{ propertyName: 'dealname', operator: 'EQ', value: dealName }]
          }
        ],
        limit: 1
      }
    }
  );

  if (existing.results?.length) {
    return String(existing.results[0].id);
  }

  const created = await hsRequest<{ id: string }>(opts, '/crm/v3/objects/deals', {
    method: 'POST',
    body: {
      properties: {
        dealname: dealName,
        pipeline: opts.dealPipeline || 'default',
        dealstage: opts.dealStage || 'appointmentscheduled'
      }
    }
  });

  const dealId = String(created.id);

  await hsRequest(
    opts,
    `/crm/v4/objects/deals/${encodeURIComponent(dealId)}/associations/default/contacts/${encodeURIComponent(contactId)}`,
    { method: 'PUT' }
  );

  if (companyId) {
    await hsRequest(
      opts,
      `/crm/v4/objects/deals/${encodeURIComponent(dealId)}/associations/default/companies/${encodeURIComponent(companyId)}`,
      { method: 'PUT' }
    );
  }

  return dealId;
}

async function ensureEnquiryNote(
  doc: CrmLeadRecord,
  contactId: string,
  companyId: string | null,
  dealId: string | null,
  opts: HubspotClientOptions
): Promise<void> {
  // Idempotency guard: check if an identical reference note is already linked to this contact
  const existingNotes = await hsRequest<{ results?: Array<{ toObjectId: number | string }> }>(
    opts,
    `/crm/v4/objects/contacts/${encodeURIComponent(contactId)}/associations/notes`
  );

  const noteIds = (existingNotes.results ?? []).map(r => String(r.toObjectId)).slice(0, 25);
  if (noteIds.length > 0) {
    const readRes = await hsRequest<{
      results?: Array<{ properties?: { hs_note_body?: string } }>;
    }>(opts, '/crm/v3/objects/notes/batch/read', {
      method: 'POST',
      body: {
        inputs: noteIds.map(id => ({ id })),
        properties: ['hs_note_body']
      }
    });
    const marker = `[Ref: ${doc.externalReference}]`;
    if ((readRes.results ?? []).some(n => n.properties?.hs_note_body?.includes(marker))) {
      return;
    }
  }

  const associations: Array<{
    to: { id: string };
    types: Array<{ associationCategory: 'HUBSPOT_DEFINED'; associationTypeId: number }>;
  }> = [
    {
      to: { id: contactId },
      types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: NOTE_TO_CONTACT_ASSOC }]
    }
  ];

  if (companyId) {
    associations.push({
      to: { id: companyId },
      types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: NOTE_TO_COMPANY_ASSOC }]
    });
  }

  if (dealId) {
    associations.push({
      to: { id: dealId },
      types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: NOTE_TO_DEAL_ASSOC }]
    });
  }

  await hsRequest(opts, '/crm/v3/objects/notes', {
    method: 'POST',
    body: {
      properties: {
        hs_timestamp: doc.createdAt,
        hs_note_body: buildHubspotNoteBody(doc)
      },
      associations
    }
  });
}

/**
 * Syncs one website enquiry idempotently to HubSpot:
 * 1. Upserts Contact keyed by `susu_external_reference` (email optional)
 * 2. Links Institution as Company (when provided)
 * 3. Creates Demo Deal (idempotent by reference) when enquiryType === 'demo'
 * 4. Attaches structured activity Note with preferences, message, UTMs & DPDP consent
 */
export async function syncEnquiryToHubspot(
  doc: CrmLeadRecord,
  opts: HubspotClientOptions
): Promise<{ contactId: string; companyId: string | null; dealId: string | null }> {
  const contactId = await upsertContact(doc, opts);

  // Secondary enrichment steps are idempotent; partial errors propagate cleanly for safe retry
  const companyId = await findOrCreateCompanyAndLink(doc, contactId, opts);
  const dealId = await ensureDemoDeal(doc, contactId, companyId, opts);
  await ensureEnquiryNote(doc, contactId, companyId, dealId, opts);

  return { contactId, companyId, dealId };
}

export async function listHubspotDealPipelines(opts: HubspotClientOptions): Promise<
  Array<{ id: string; label: string; stages: Array<{ id: string; label: string }> }>
> {
  const res = await hsRequest<{
    results?: Array<{
      id: string;
      label: string;
      stages?: Array<{ id: string; label: string }>;
    }>;
  }>(opts, '/crm/v3/pipelines/deals');

  return (res.results ?? []).map(p => ({
    id: p.id,
    label: p.label,
    stages: (p.stages ?? []).map(s => ({ id: s.id, label: s.label }))
  }));
}

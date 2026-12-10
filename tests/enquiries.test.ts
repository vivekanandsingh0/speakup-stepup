import { describe, expect, it } from 'vitest';
import {
  buildCrmPayload,
  buildHubspotContactProperties,
  buildHubspotNoteBody,
  splitContactName
} from '../src/lib/enquiries/crmConfig';
import { computeNextAttemptIso, dispatchToHubspot } from '../src/lib/enquiries/crmWorker';
import { syncEnquiryToHubspot } from '../src/lib/enquiries/hubspotClient';
import { normalizePhoneToE164, suggestEmailCorrection, validateAndNormalizeEnquiry } from '../src/lib/enquiries/validation';

describe('Enquiry validation & normalization', () => {
  it('normalizes Indian mobile numbers to E.164 and rejects invalid ones', () => {
    expect(normalizePhoneToE164('98765 43210')).toEqual({ ok: true, e164: '+919876543210' });
    expect(normalizePhoneToE164('09876543210')).toEqual({ ok: true, e164: '+919876543210' });
    expect(normalizePhoneToE164('+91-88600-50157')).toEqual({ ok: true, e164: '+918860050157' });
    expect(normalizePhoneToE164('+44 7911 123456')).toEqual({ ok: true, e164: '+447911123456' });
    expect(normalizePhoneToE164('12345').ok).toBe(false);
    expect(normalizePhoneToE164('5876543210').ok).toBe(false);
  });

  it('suggests email typo fixes without blocking', () => {
    expect(suggestEmailCorrection('asha@gmial.com')).toBe('asha@gmail.com');
    expect(suggestEmailCorrection('asha@gmail.com')).toBeNull();
  });

  it('validates demo enquiry with Unicode name, strips HTML, and requires consent', () => {
    const missingConsent = validateAndNormalizeEnquiry({
      enquiryType: 'demo',
      contactName: 'आशा शर्मा',
      phone: '9876543210',
      institutionName: 'Sunrise Public School',
      institutionType: 'school',
      city: 'Pune',
      state: 'Maharashtra',
      designation: 'principal',
      consent: false
    });
    expect(missingConsent.ok).toBe(false);
    if (!missingConsent.ok) {
      expect(missingConsent.fieldErrors.consent).toBeDefined();
    }

    const valid = validateAndNormalizeEnquiry({
      enquiryType: 'demo',
      contactName: '<b>आशा शर्मा</b>',
      phone: '09876543210',
      email: '',
      institutionName: 'Sunrise Public School',
      institutionType: 'school',
      city: 'Pune',
      state: 'Maharashtra',
      designation: 'principal',
      expectedLearners: '201-500',
      preferredMethod: 'whatsapp',
      consent: true
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.contactName).toBe('आशा शर्मा');
      expect(valid.data.phoneE164).toBe('+919876543210');
      expect(valid.data.email).toBeNull();
    }
  });

  it('requires phone or email and message for general contact', () => {
    const invalid = validateAndNormalizeEnquiry({
      enquiryType: 'general',
      contactName: 'Ravi',
      message: 'Hi there',
      consent: true
    });
    expect(invalid.ok).toBe(false);

    const valid = validateAndNormalizeEnquiry({
      enquiryType: 'general',
      contactName: 'Ravi',
      email: 'ravi@example.com',
      message: 'Please call us back about teacher orientation.',
      consent: true
    });
    expect(valid.ok).toBe(true);
  });
});

describe('CRM payload & backoff schedule', () => {
  it('builds schema v1.0 CRM payload', () => {
    const payload = buildCrmPayload({
      externalReference: 'SUSU-2026-000001',
      enquiryType: 'demo',
      createdAt: '2026-12-07T10:15:00.000Z',
      contactName: 'Asha Sharma',
      phoneE164: '+919876543210',
      email: null,
      designation: 'principal',
      institutionName: 'Sunrise School',
      institutionType: 'school',
      city: 'Pune',
      state: 'Maharashtra',
      expectedLearners: '201-500',
      preferredMethod: 'whatsapp',
      preferredTime: 'morning',
      preferredDates: null,
      message: null,
      consentNoticeVersion: '2026-12-07',
      consentAt: '2026-12-07T10:15:00.000Z',
      sourcePage: '/book-a-demo',
      referrer: 'direct/unknown',
      utmSource: 'whatsapp',
      utmMedium: null,
      utmCampaign: null,
      utmTerm: null,
      utmContent: null,
      duplicateOf: null
    });

    expect(payload.schema_version).toBe('1.0');
    expect(payload.external_reference).toBe('SUSU-2026-000001');
    expect(payload.contact.phone_e164).toBe('+919876543210');
    expect(payload.consent.given).toBe(true);
  });

  it('computes exponential backoff schedule and stops after max retries', () => {
    for (let attempt = 1; attempt <= 7; attempt++) {
      expect(computeNextAttemptIso(attempt)).not.toBeNull();
    }
    expect(computeNextAttemptIso(8)).toBeNull();
  });

  it('splits Unicode names and builds HubSpot properties without requiring email', () => {
    expect(splitContactName('  Asha   Devi Sharma ')).toEqual({
      firstname: 'Asha',
      lastname: 'Devi Sharma'
    });
    expect(splitContactName('Goldy')).toEqual({ firstname: 'Goldy', lastname: '' });

    const props = buildHubspotContactProperties({
      externalReference: 'SUSU-2026-000042',
      enquiryType: 'demo',
      createdAt: '2026-12-10T08:00:00.000Z',
      contactName: 'आशा शर्मा',
      phoneE164: '+919876543210',
      email: null,
      designation: 'principal',
      institutionName: 'Sunrise Public School',
      institutionType: 'school',
      city: 'Nashik',
      state: 'Maharashtra',
      expectedLearners: '201-500',
      preferredMethod: 'whatsapp',
      preferredTime: 'morning',
      preferredDates: 'Next Tue',
      message: 'Need 3 kits',
      consentNoticeVersion: '2026-12-07',
      consentAt: '2026-12-10T08:00:00.000Z',
      sourcePage: '/book-a-demo',
      referrer: 'direct/unknown',
      utmSource: 'whatsapp',
      utmMedium: 'social',
      utmCampaign: 'dec_demo',
      utmTerm: null,
      utmContent: null,
      duplicateOf: 'SUSU-2026-000010'
    });

    expect(props.susu_external_reference).toBe('SUSU-2026-000042');
    expect(props.email).toBeUndefined();
    expect(props.phone).toBe('+919876543210');
    expect(props.company).toBe('Sunrise Public School');
    expect(props.susu_utm_source).toContain('whatsapp / social / dec_demo');

    const noteBody = buildHubspotNoteBody({
      externalReference: 'SUSU-2026-000042',
      enquiryType: 'demo',
      createdAt: '2026-12-10T08:00:00.000Z',
      contactName: 'आशा शर्मा',
      phoneE164: '+919876543210',
      email: null,
      designation: 'principal',
      institutionName: 'Sunrise Public School',
      institutionType: 'school',
      city: 'Nashik',
      state: 'Maharashtra',
      expectedLearners: '201-500',
      preferredMethod: 'whatsapp',
      preferredTime: 'morning',
      preferredDates: 'Next Tue',
      message: 'Need 3 kits',
      consentNoticeVersion: '2026-12-07',
      consentAt: '2026-12-10T08:00:00.000Z',
      sourcePage: '/book-a-demo',
      referrer: 'direct/unknown',
      utmSource: 'whatsapp',
      utmMedium: 'social',
      utmCampaign: 'dec_demo',
      utmTerm: null,
      utmContent: null,
      duplicateOf: 'SUSU-2026-000010'
    });
    expect(noteBody).toContain('[Ref: SUSU-2026-000042]');
    expect(noteBody).toContain('REPEAT ENQUIRY: Matches earlier lead SUSU-2026-000010');
    expect(noteBody).toContain('Need 3 kits');
  });

  it('syncs idempotently to HubSpot across retries without duplicating deals or notes', async () => {
    const calls: Array<{ url: string; method: string }> = [];
    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      const method = init?.method || 'GET';
      calls.push({ url, method });

      if (url.endsWith('/crm/v3/objects/contacts/batch/upsert')) {
        return new Response(JSON.stringify({ results: [{ id: '101' }] }), { status: 200 });
      }
      if (url.endsWith('/crm/v3/objects/companies/search')) {
        return new Response(JSON.stringify({ results: [{ id: '202' }] }), { status: 200 });
      }
      if (url.includes('/crm/v4/objects/contacts/101/associations/default/companies/202')) {
        return new Response(JSON.stringify({ fromObjectId: 101, toObjectId: 202 }), { status: 200 });
      }
      if (url.endsWith('/crm/v3/objects/deals/search')) {
        return new Response(JSON.stringify({ results: [{ id: '303' }] }), { status: 200 });
      }
      if (url.endsWith('/crm/v4/objects/contacts/101/associations/notes')) {
        return new Response(JSON.stringify({ results: [{ toObjectId: 404 }] }), { status: 200 });
      }
      if (url.endsWith('/crm/v3/objects/notes/batch/read')) {
        return new Response(
          JSON.stringify({
            results: [{ id: '404', properties: { hs_note_body: 'Website Enquiry [Ref: SUSU-2026-000099]' } }]
          }),
          { status: 200 }
        );
      }
      throw new Error(`Unexpected HubSpot call on retry: ${method} ${url}`);
    };

    const result = await syncEnquiryToHubspot(
      {
        externalReference: 'SUSU-2026-000099',
        enquiryType: 'demo',
        createdAt: '2026-12-10T08:00:00.000Z',
        contactName: 'Ramesh Rao',
        phoneE164: '+919876543210',
        email: null,
        designation: 'director',
        institutionName: 'Apex Coaching',
        institutionType: 'coaching',
        city: 'Delhi',
        state: 'Delhi',
        expectedLearners: '51-200',
        preferredMethod: 'phone',
        preferredTime: 'afternoon',
        preferredDates: null,
        message: 'Call back',
        consentNoticeVersion: '2026-12-07',
        consentAt: '2026-12-10T08:00:00.000Z',
        sourcePage: '/book-a-demo',
        referrer: 'direct/unknown',
        utmSource: null,
        utmMedium: null,
        utmCampaign: null,
        utmTerm: null,
        utmContent: null,
        duplicateOf: null
      },
      { token: 'pat-test-token', fetchImpl: mockFetch }
    );

    expect(result).toEqual({ contactId: '101', companyId: '202', dealId: '303' });
    expect(calls.some(c => c.url.endsWith('/crm/v3/objects/deals'))).toBe(false);
    expect(calls.some(c => c.url.endsWith('/crm/v3/objects/notes'))).toBe(false);
  });

  it('holds enquiries as pending with auth alert on 401 and marks 400 payload rejections as needs_attention', async () => {
    const prevToken = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
    process.env.HUBSPOT_PRIVATE_APP_TOKEN = 'pat-na1-unit-test';

    const baseDoc = {
      id: 1,
      crmStatus: 'pending',
      crmAttempts: 0,
      externalReference: 'SUSU-2026-000123',
      enquiryType: 'demo',
      createdAt: '2026-12-10T08:00:00.000Z',
      contactName: 'Anita Verma',
      phoneE164: '+919876543210',
      email: 'anita@school.edu',
      designation: 'principal',
      institutionName: 'Model School',
      institutionType: 'school',
      city: 'Kochi',
      state: 'Kerala',
      expectedLearners: '201-500',
      preferredMethod: 'whatsapp',
      preferredTime: 'morning',
      preferredDates: null,
      message: null,
      consentNoticeVersion: '2026-12-07',
      consentAt: '2026-12-10T08:00:00.000Z',
      sourcePage: '/book-a-demo',
      referrer: 'direct/unknown',
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
      utmTerm: null,
      utmContent: null,
      duplicateOf: null
    };

    try {
      const authOutcome = await dispatchToHubspot(baseDoc, async () =>
        new Response(JSON.stringify({ message: 'Invalid OAuth token' }), { status: 401 })
      );
      expect(authOutcome.status).toBe('pending');
      expect(authOutcome.authAlertRequired).toBe(true);
      expect(authOutcome.nextAttemptAt).toBeTruthy();

      const badPayloadOutcome = await dispatchToHubspot(baseDoc, async () =>
        new Response(JSON.stringify({ message: 'Invalid property value' }), { status: 400 })
      );
      expect(badPayloadOutcome.status).toBe('needs_attention');
      expect(badPayloadOutcome.nextAttemptAt).toBeNull();

      const rateLimitOutcome = await dispatchToHubspot(baseDoc, async () =>
        new Response('Too many requests', { status: 429, headers: { 'Retry-After': '120' } })
      );
      expect(rateLimitOutcome.status).toBe('pending');
      expect(rateLimitOutcome.nextAttemptAt).toBeTruthy();
    } finally {
      if (prevToken === undefined) delete process.env.HUBSPOT_PRIVATE_APP_TOKEN;
      else process.env.HUBSPOT_PRIVATE_APP_TOKEN = prevToken;
    }
  });
});

import { describe, expect, it } from 'vitest';
import { buildCrmPayload } from '../src/lib/enquiries/crmConfig';
import { computeNextAttemptIso } from '../src/lib/enquiries/crmWorker';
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
});

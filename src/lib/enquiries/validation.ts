import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { z } from 'zod';

export const INDIAN_STATES_AND_UTS = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
  'Outside India'
] as const;

export const INSTITUTION_TYPES = [
  { value: 'school', label: 'School' },
  { value: 'college', label: 'College' },
  { value: 'coaching', label: 'Coaching / training institute' },
  { value: 'corporate', label: 'Corporate / training team' },
  { value: 'other', label: 'Other' }
] as const;

export const DESIGNATIONS = [
  { value: 'principal', label: 'Principal' },
  { value: 'director_owner', label: 'Director / Owner' },
  { value: 'head_of_dept', label: 'Head of English / Department' },
  { value: 'trainer_teacher', label: 'Trainer / Teacher' },
  { value: 'administrator', label: 'Administrator' },
  { value: 'other', label: 'Other' }
] as const;

export const EXPECTED_LEARNERS_OPTIONS = [
  '1-50',
  '51-200',
  '201-500',
  '500+',
  'Not sure'
] as const;

export const CONTACT_METHODS = [
  { value: 'phone', label: 'Phone' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' }
] as const;

export const TIME_WINDOWS = [
  { value: 'morning', label: 'Morning (9 AM – 12 PM)' },
  { value: 'afternoon', label: 'Afternoon (12 PM – 4 PM)' },
  { value: 'evening', label: 'Evening (4 PM – 7 PM)' }
] as const;

export const ENQUIRY_TYPES = ['demo', 'general', 'game_waitlist'] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

const COMMON_DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'outlok.com': 'outlook.com',
  'hotmal.com': 'hotmail.com',
  'rediffmal.com': 'rediffmail.com'
};

export function stripHtml(input: string): string {
  return input.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

export function suggestEmailCorrection(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  const at = trimmed.lastIndexOf('@');
  if (at <= 0) return null;
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  const fix = COMMON_DOMAIN_TYPOS[domain];
  return fix ? `${local}@${fix}` : null;
}

/**
 * Normalizes Indian mobile numbers (10 digits starting 6-9, optional +91/0)
 * and valid international numbers to E.164 format.
 */
export function normalizePhoneToE164(raw: string): { ok: true; e164: string } | { ok: false; error: string } {
  const cleaned = raw.replace(/[\s\-().]/g, '').trim();
  if (!cleaned) return { ok: false, error: 'Please enter a phone or WhatsApp number.' };

  // Handle common Indian format with leading 0 (e.g. 09876543210)
  const indianZero = cleaned.match(/^0([6-9]\d{9})$/);
  const candidate = indianZero ? `+91${indianZero[1]}` : cleaned;

  const parsed = candidate.startsWith('+')
    ? parsePhoneNumberFromString(candidate)
    : parsePhoneNumberFromString(candidate, 'IN');

  if (!parsed || !parsed.isValid()) {
    return {
      ok: false,
      error: 'Please enter a valid 10-digit Indian mobile number or international number with country code.'
    };
  }

  if (parsed.country === 'IN') {
    const national = parsed.nationalNumber;
    if (!/^[6-9]\d{9}$/.test(national)) {
      return { ok: false, error: 'Indian mobile numbers must be 10 digits starting with 6, 7, 8, or 9.' };
    }
  }

  return { ok: true, e164: parsed.number };
}

export interface NormalizedEnquiryInput {
  enquiryType: EnquiryType;
  contactName: string;
  phoneE164: string | null;
  email: string | null;
  institutionName: string | null;
  institutionType: string | null;
  city: string | null;
  state: string | null;
  designation: string | null;
  expectedLearners: string | null;
  preferredMethod: string | null;
  preferredTime: string | null;
  preferredDates: string | null;
  message: string | null;
  consentGiven: true;
  consentNoticeVersion: string;
  idempotencyKey: string;
  sourcePage: string;
  referrer: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  deviceType: string;
  honeypotHit: boolean;
  turnstileToken: string;
}

const optionalTrimmed = (max: number) =>
  z
    .string()
    .optional()
    .transform(v => (v ? stripHtml(v).slice(0, max) : ''));

export const rawEnquirySchema = z.object({
  enquiryType: z.enum(ENQUIRY_TYPES).default('demo'),
  contactName: z.string().transform(v => stripHtml(v)),
  phone: optionalTrimmed(40),
  email: optionalTrimmed(160),
  institutionName: optionalTrimmed(120),
  institutionType: optionalTrimmed(40),
  city: optionalTrimmed(120),
  state: optionalTrimmed(80),
  designation: optionalTrimmed(40),
  expectedLearners: optionalTrimmed(40),
  preferredMethod: optionalTrimmed(20),
  preferredTime: optionalTrimmed(20),
  preferredDates: optionalTrimmed(120),
  message: z
    .string()
    .optional()
    .transform(v => (v ? v.replace(/<[^>]*>/g, '').trim().slice(0, 1000) : '')),
  consent: z.union([z.boolean(), z.string()]).transform(v => v === true || v === 'true' || v === 'on' || v === '1'),
  consentNoticeVersion: optionalTrimmed(40),
  idempotencyKey: optionalTrimmed(120),
  sourcePage: optionalTrimmed(200),
  referrer: optionalTrimmed(400),
  utmSource: optionalTrimmed(120),
  utmMedium: optionalTrimmed(120),
  utmCampaign: optionalTrimmed(120),
  utmTerm: optionalTrimmed(120),
  utmContent: optionalTrimmed(120),
  deviceType: optionalTrimmed(40),
  website_url: optionalTrimmed(200),
  turnstileToken: optionalTrimmed(2048)
});

export type ValidationSuccess = { ok: true; data: NormalizedEnquiryInput; fieldErrors?: never };
export type ValidationFailure = {
  ok: false;
  error: string;
  fieldErrors: Record<string, string>;
};

export function validateAndNormalizeEnquiry(raw: unknown): ValidationSuccess | ValidationFailure {
  const parsed = rawEnquirySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Please check the highlighted fields and try again.',
      fieldErrors: { form: 'Invalid submission format.' }
    };
  }

  const v = parsed.data;
  const fieldErrors: Record<string, string> = {};

  if (v.contactName.length < 2 || v.contactName.length > 80) {
    fieldErrors.contactName = 'Name must be between 2 and 80 characters.';
  }

  let phoneE164: string | null = null;
  if (v.phone) {
    const ph = normalizePhoneToE164(v.phone);
    if (!ph.ok) fieldErrors.phone = ph.error;
    else phoneE164 = ph.e164;
  }

  let email: string | null = null;
  if (v.email) {
    const emailOk = z.string().email().safeParse(v.email.trim());
    if (!emailOk.success) {
      fieldErrors.email = 'Please enter a valid email address.';
    } else {
      email = v.email.trim().toLowerCase();
    }
  }

  if (v.enquiryType === 'demo') {
    if (!v.phone) fieldErrors.phone = 'Please enter your phone or WhatsApp number.';
    if (v.institutionName.length < 2 || v.institutionName.length > 120) {
      fieldErrors.institutionName = 'Institution name must be between 2 and 120 characters.';
    }
    if (!INSTITUTION_TYPES.some(t => t.value === v.institutionType)) {
      fieldErrors.institutionType = 'Please choose an institution type.';
    }
    if (v.city.length < 2) {
      fieldErrors.city = 'Please enter your city.';
    }
    if (!INDIAN_STATES_AND_UTS.includes(v.state as (typeof INDIAN_STATES_AND_UTS)[number])) {
      fieldErrors.state = 'Please select your state or Outside India.';
    }
    if (!DESIGNATIONS.some(d => d.value === v.designation)) {
      fieldErrors.designation = 'Please select your designation.';
    }
  } else if (v.enquiryType === 'general') {
    if (!phoneE164 && !email) {
      fieldErrors.phone = 'Please provide at least a phone/WhatsApp number or an email address.';
      fieldErrors.email = 'Please provide at least a phone/WhatsApp number or an email address.';
    }
    if (!v.message || v.message.length < 4) {
      fieldErrors.message = 'Please enter a short message (at least 4 characters).';
    }
  } else if (v.enquiryType === 'game_waitlist') {
    if (!phoneE164 && !email) {
      fieldErrors.phone = 'Please provide a phone/WhatsApp number or an email address.';
    }
  }

  if (!v.consent) {
    fieldErrors.consent = 'Please tick the consent box so we can contact you regarding your enquiry.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstKey = Object.keys(fieldErrors)[0];
    return {
      ok: false,
      error: fieldErrors[firstKey],
      fieldErrors
    };
  }

  return {
    ok: true,
    data: {
      enquiryType: v.enquiryType,
      contactName: v.contactName,
      phoneE164,
      email,
      institutionName: v.institutionName || null,
      institutionType: v.institutionType || null,
      city: v.city || null,
      state: v.state || null,
      designation: v.designation || null,
      expectedLearners: v.expectedLearners || null,
      preferredMethod: v.preferredMethod || null,
      preferredTime: v.preferredTime || null,
      preferredDates: v.preferredDates || null,
      message: v.message || null,
      consentGiven: true,
      consentNoticeVersion: v.consentNoticeVersion || '2026-12-07',
      idempotencyKey: v.idempotencyKey || crypto.randomUUID(),
      sourcePage: v.sourcePage || '/book-a-demo',
      referrer: v.referrer || 'direct/unknown',
      utmSource: v.utmSource || null,
      utmMedium: v.utmMedium || null,
      utmCampaign: v.utmCampaign || null,
      utmTerm: v.utmTerm || null,
      utmContent: v.utmContent || null,
      deviceType: v.deviceType || 'unknown',
      honeypotHit: Boolean(v.website_url),
      turnstileToken: v.turnstileToken
    }
  };
}

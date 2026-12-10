/**
 * Config-driven CRM payload mapping (PRD §8.3 CRM-2, §8.5).
 * Field names and limits live in configuration so vendor adjustments do not require code edits.
 */
export const CRM_CONFIG = {
  schemaVersion: '1.0',
  retryScheduleMinutes: [1, 5, 30, 120, 360, 1440, 4320] as const,
  fieldLimits: {
    contactName: 80,
    institutionName: 120,
    city: 120,
    message: 1000
  }
} as const;

export interface CrmLeadRecord {
  externalReference: string;
  enquiryType: string;
  createdAt: string;
  contactName: string;
  phoneE164: string | null;
  email: string | null;
  designation: string | null;
  institutionName: string | null;
  institutionType: string | null;
  city: string | null;
  state: string | null;
  expectedLearners: string | null;
  preferredMethod: string | null;
  preferredTime: string | null;
  preferredDates: string | null;
  message: string | null;
  consentNoticeVersion: string;
  consentAt: string;
  sourcePage: string;
  referrer: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  duplicateOf: string | null;
}

export function buildCrmPayload(record: CrmLeadRecord) {
  return {
    schema_version: CRM_CONFIG.schemaVersion,
    external_reference: record.externalReference,
    enquiry_type: record.enquiryType,
    submitted_at: record.createdAt,
    contact: {
      name: record.contactName.slice(0, CRM_CONFIG.fieldLimits.contactName),
      phone_e164: record.phoneE164,
      email: record.email,
      designation: record.designation
    },
    institution: {
      name: record.institutionName?.slice(0, CRM_CONFIG.fieldLimits.institutionName) ?? null,
      type: record.institutionType,
      city: record.city?.slice(0, CRM_CONFIG.fieldLimits.city) ?? null,
      state: record.state,
      expected_learners: record.expectedLearners
    },
    preferences: {
      contact_method: record.preferredMethod,
      time_window: record.preferredTime,
      demo_dates: record.preferredDates
    },
    message: record.message?.slice(0, CRM_CONFIG.fieldLimits.message) ?? null,
    consent: {
      given: true,
      notice_version: record.consentNoticeVersion,
      at: record.consentAt
    },
    source: {
      page: record.sourcePage,
      referrer: record.referrer,
      utm: {
        source: record.utmSource,
        medium: record.utmMedium,
        campaign: record.utmCampaign,
        term: record.utmTerm,
        content: record.utmContent
      }
    },
    duplicate_of: record.duplicateOf
  };
}

/**
 * Five compact custom HubSpot Contact properties — fits comfortably inside
 * HubSpot Free Tier's 10-custom-property limit while keeping `email` optional.
 */
export const HUBSPOT_CUSTOM_CONTACT_PROPERTIES = [
  {
    name: 'susu_external_reference',
    label: 'SUSU Enquiry Reference',
    description: 'Unique website enquiry reference (SUSU-YYYY-NNNNNN) used for idempotent upsert.',
    groupName: 'contactinformation',
    type: 'string',
    fieldType: 'text',
    hasUniqueValue: true,
    formField: false
  },
  {
    name: 'susu_enquiry_type',
    label: 'SUSU Enquiry Type',
    description: 'Website enquiry category: demo, general, or game_waitlist.',
    groupName: 'contactinformation',
    type: 'string',
    fieldType: 'text',
    hasUniqueValue: false,
    formField: false
  },
  {
    name: 'susu_institution_type',
    label: 'SUSU Institution Type',
    description: 'school, college, coaching, corporate, or other.',
    groupName: 'contactinformation',
    type: 'string',
    fieldType: 'text',
    hasUniqueValue: false,
    formField: false
  },
  {
    name: 'susu_expected_learners',
    label: 'SUSU Expected Learners',
    description: 'Estimated learner count or bracket from demo enquiry.',
    groupName: 'contactinformation',
    type: 'string',
    fieldType: 'text',
    hasUniqueValue: false,
    formField: false
  },
  {
    name: 'susu_utm_source',
    label: 'SUSU Lead Source / UTM',
    description: 'Source page and UTM campaign summary captured at submission.',
    groupName: 'contactinformation',
    type: 'string',
    fieldType: 'text',
    hasUniqueValue: false,
    formField: false
  }
] as const;

export function splitContactName(fullName: string): { firstname: string; lastname: string } {
  const cleaned = fullName.trim().replace(/\s+/g, ' ').slice(0, CRM_CONFIG.fieldLimits.contactName);
  if (!cleaned) return { firstname: 'Enquiry', lastname: '' };
  const idx = cleaned.indexOf(' ');
  if (idx === -1) return { firstname: cleaned, lastname: '' };
  return {
    firstname: cleaned.slice(0, idx),
    lastname: cleaned.slice(idx + 1)
  };
}

export function buildHubspotContactProperties(record: CrmLeadRecord): Record<string, string> {
  const { firstname, lastname } = splitContactName(record.contactName);
  const utmParts = [record.utmSource, record.utmMedium, record.utmCampaign].filter(Boolean);
  const sourceSummary = utmParts.length > 0 ? `${record.sourcePage} (${utmParts.join(' / ')})` : record.sourcePage;

  const props: Record<string, string> = {
    susu_external_reference: record.externalReference,
    susu_enquiry_type: record.enquiryType,
    susu_utm_source: sourceSummary.slice(0, 250),
    firstname,
    lifecyclestage: 'lead',
    hs_lead_status: 'NEW'
  };

  if (lastname) props.lastname = lastname;
  if (record.phoneE164) props.phone = record.phoneE164;
  if (record.email) props.email = record.email;
  if (record.designation) props.jobtitle = record.designation.slice(0, 120);
  if (record.institutionName) props.company = record.institutionName.slice(0, CRM_CONFIG.fieldLimits.institutionName);
  if (record.city) props.city = record.city.slice(0, CRM_CONFIG.fieldLimits.city);
  if (record.state) props.state = record.state.slice(0, 100);
  if (record.institutionType) props.susu_institution_type = record.institutionType;
  if (record.expectedLearners) props.susu_expected_learners = record.expectedLearners;

  return props;
}

export function buildHubspotNoteBody(record: CrmLeadRecord): string {
  const lines = [
    `Website Enquiry [Ref: ${record.externalReference}]`,
    `Type: ${record.enquiryType}`,
    `Submitted At (UTC): ${record.createdAt}`,
    record.duplicateOf ? `REPEAT ENQUIRY: Matches earlier lead ${record.duplicateOf} (within 30 days)` : null,
    '',
    `Contact: ${record.contactName}`,
    record.phoneE164 ? `Phone / WhatsApp: ${record.phoneE164}` : null,
    record.email ? `Email: ${record.email}` : null,
    record.designation ? `Designation: ${record.designation}` : null,
    record.institutionName
      ? `Institution: ${record.institutionName}${record.institutionType ? ` (${record.institutionType})` : ''}`
      : null,
    record.city || record.state ? `Location: ${[record.city, record.state].filter(Boolean).join(', ')}` : null,
    record.expectedLearners ? `Expected Learners: ${record.expectedLearners}` : null,
    '',
    `Preferred Method: ${record.preferredMethod || '-'}`,
    `Preferred Time: ${record.preferredTime || '-'}`,
    `Preferred Demo Dates: ${record.preferredDates || '-'}`,
    '',
    `Message:\n${record.message?.slice(0, CRM_CONFIG.fieldLimits.message) || '(none)'}`,
    '',
    `Attribution: page=${record.sourcePage}, referrer=${record.referrer}`,
    `UTM: source=${record.utmSource || '-'}, medium=${record.utmMedium || '-'}, campaign=${record.utmCampaign || '-'}, term=${record.utmTerm || '-'}, content=${record.utmContent || '-'}`,
    `DPDP Consent: given=true, version=${record.consentNoticeVersion}, at=${record.consentAt}`
  ];

  return lines.filter((line): line is string => line !== null).join('\n');
}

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

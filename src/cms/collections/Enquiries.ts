import type { CollectionConfig } from 'payload';
import { canReadEnquiries, isAdmin } from '../access';

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    useAsTitle: 'externalReference',
    defaultColumns: [
      'externalReference',
      'enquiryType',
      'contactName',
      'institutionName',
      'city',
      'crmStatus',
      'crmAttempts',
      'createdAt'
    ],
    group: 'Operations & Leads',
    description: 'Read-only enquiry log (CMS-8). Enquiries are never auto-erased; Admin can export CSV or retry failed CRM syncs via /api/admin/enquiries.'
  },
  access: {
    read: canReadEnquiries,
    create: () => false,
    update: () => false,
    delete: isAdmin
  },
  fields: [
    { name: 'externalReference', type: 'text', required: true, unique: true, index: true },
    { name: 'idempotencyKey', type: 'text', required: true, unique: true, index: true },
    {
      name: 'enquiryType',
      type: 'select',
      required: true,
      options: [
        { label: 'Demo', value: 'demo' },
        { label: 'General Contact', value: 'general' },
        { label: 'Game Waitlist', value: 'game_waitlist' }
      ]
    },
    { name: 'contactName', type: 'text', required: true },
    { name: 'phoneE164', type: 'text', index: true },
    { name: 'email', type: 'text', index: true },
    { name: 'designation', type: 'text' },
    { name: 'institutionName', type: 'text' },
    { name: 'institutionType', type: 'text' },
    { name: 'city', type: 'text' },
    { name: 'state', type: 'text' },
    { name: 'expectedLearners', type: 'text' },
    { name: 'preferredMethod', type: 'text' },
    { name: 'preferredTime', type: 'text' },
    { name: 'preferredDates', type: 'text' },
    { name: 'message', type: 'textarea' },
    { name: 'consentGiven', type: 'checkbox', required: true },
    { name: 'consentNoticeVersion', type: 'text', required: true },
    { name: 'consentAt', type: 'date', required: true },
    { name: 'sourcePage', type: 'text' },
    { name: 'referrer', type: 'text' },
    { name: 'utmSource', type: 'text' },
    { name: 'utmMedium', type: 'text' },
    { name: 'utmCampaign', type: 'text' },
    { name: 'utmTerm', type: 'text' },
    { name: 'utmContent', type: 'text' },
    { name: 'deviceType', type: 'text' },
    { name: 'duplicateOf', type: 'text' },
    {
      name: 'crmStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Processing', value: 'processing' },
        { label: 'Synced', value: 'synced' },
        { label: 'Needs Attention', value: 'needs_attention' },
        { label: 'Spam Filtered', value: 'spam_filtered' }
      ]
    },
    { name: 'crmAttempts', type: 'number', defaultValue: 0 },
    { name: 'crmNextAttemptAt', type: 'date', index: true },
    { name: 'crmLastHttpStatus', type: 'number' },
    { name: 'crmLastError', type: 'textarea' },
    { name: 'crmRecordId', type: 'text' },
    { name: 'crmSyncedAt', type: 'date' },
    {
      name: 'emailStatus',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Sent', value: 'sent' },
        { label: 'Failed', value: 'failed' },
        { label: 'Skipped', value: 'skipped' }
      ]
    },
    { name: 'emailAttempts', type: 'number', defaultValue: 0 },
    { name: 'emailLastError', type: 'textarea' },
    { name: 'emailSentAt', type: 'date' }
  ]
};

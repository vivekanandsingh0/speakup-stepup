import type { GlobalConfig } from 'payload';
import { isAdmin, isAdminField } from '../access';
import { recordAuditLog, revalidateCmsCache } from '../audit';

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: {
    group: 'Content'
  },
  access: {
    read: () => true,
    update: isAdmin
  },
  fields: [
    { name: 'siteName', type: 'text', required: true, defaultValue: 'Speak Up Step Up' },
    { name: 'tagline', type: 'text', defaultValue: 'The English Speaking Game for Classrooms' },
    { name: 'logoUrl', type: 'text', defaultValue: '/assets/89f478709397fde851da0dedbd5e4d3b.png' },
    { name: 'partnerLogoUrl', type: 'text', defaultValue: '/assets/4b3301ff3fc577b5c966e9ecee22b291.png' },
    { name: 'partnerLogoAlt', type: 'text', defaultValue: 'Tricks – Let’s Connect the Dots' },
    {
      name: 'headerLinks',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
        { name: 'isGameLink', type: 'checkbox', defaultValue: false }
      ]
    },
    { name: 'headerCtaLabel', type: 'text' },
    { name: 'headerCtaHref', type: 'text' },
    {
      name: 'footerLinks',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true }
      ]
    },
    {
      name: 'legalLinks',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true }
      ]
    },
    { name: 'copyrightText', type: 'text', defaultValue: '© 2026 Speak Up Step Up · speakupstepup.com' },
    { name: 'contactPersonTitle', type: 'text', defaultValue: 'Speak Up Step Up Team' },
    { name: 'contactEmail', type: 'email', required: true, defaultValue: 'hello@speakupstepup.com' },
    { name: 'contactPhone', type: 'text', required: true, defaultValue: '+91 88600 50157' },
    { name: 'whatsappNumber', type: 'text', required: true, defaultValue: '918860050157' },
    {
      name: 'whatsappPrefill',
      type: 'text',
      defaultValue: 'Hi, I’d like to know more about Speak Up Step Up'
    },
    { name: 'regionsServed', type: 'text', defaultValue: 'Our team works in Mumbai, Nashik, Delhi NCR, Haryana, Kerala and Bihar.' },
    { name: 'locationText', type: 'text', defaultValue: 'Igatpuri, Nashik, Maharashtra' },
    { name: 'linkedinUrl', type: 'text', defaultValue: 'https://linkedin.com/in/ashishkhurana0608' },
    { name: 'youtubeUrl', type: 'text' },
    { name: 'defaultSeoTitle', type: 'text', defaultValue: 'Speak Up Step Up | Classroom English Speaking & Tense Game' },
    {
      name: 'defaultSeoDescription',
      type: 'textarea',
      defaultValue:
        'A classroom English speaking game for schools, colleges, and coaching institutes: seven tenses on one time line, 200 verbs, and no translation.'
    },
    { name: 'defaultOgImageUrl', type: 'text', defaultValue: '/assets/og-speakup-stepup.png' },
    { name: 'plausibleDomain', type: 'text', defaultValue: 'speakupstepup.com' },
    {
      name: 'notificationEmails',
      type: 'text',
      defaultValue: 'hello@speakupstepup.com',
      access: {
        read: isAdminField
      }
    },
    {
      name: 'enquirySuccessSla',
      type: 'text',
      required: true,
      defaultValue: 'Our team will reach out to you within one business day via phone or WhatsApp.'
    },
    { name: 'consentNoticeVersion', type: 'text', defaultValue: '2026-12-07' },
    {
      name: 'consentNoticeText',
      type: 'textarea',
      defaultValue:
        'I agree to be contacted by the Speak Up Step Up team regarding my enquiry and accept the Privacy Policy.'
    }
  ],
  hooks: {
    afterChange: [
      async ({ req }) => {
        await recordAuditLog(req.payload, {
          actorId: req.user?.id,
          actorEmail: req.user?.email,
          action: 'site_settings_updated',
          collectionSlug: 'site-settings',
          summary: 'Global site settings updated.'
        });
        revalidateCmsCache();
      }
    ]
  }
};

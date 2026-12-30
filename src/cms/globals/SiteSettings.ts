import type { GlobalConfig } from 'payload';
import { isAdmin, isAdminField } from '../access';
import { recordAuditLog, revalidateCmsCache } from '../audit';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const validateHex = (val: string | null | undefined) => {
  if (!val || !val.trim()) return true;
  if (HEX_COLOR_RE.test(val.trim())) return true;
  return 'Enter a valid 6-digit hex color like #142340.';
};

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings, Theme & Navigation',
  admin: {
    group: 'Content',
    description:
      'Control global brand logos, announcement banner, navigation menus & dropdowns, footer, theme palette, form labels/options, Thank-You/404 copy, and SEO defaults.'
  },
  access: {
    read: () => true,
    update: isAdmin
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand & Banner',
          fields: [
            { name: 'siteName', type: 'text', required: true, defaultValue: 'TRICKS' },
            { name: 'tagline', type: 'text', defaultValue: 'Crafting Confident Communicators.' },
            {
              type: 'row',
              fields: [
                {
                  name: 'logoUpload',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'Primary header brand logo (Media Library upload overrides URL below).' }
                },
                {
                  name: 'logoUrl',
                  type: 'text',
                  defaultValue: '/assets/4b3301ff3fc577b5c966e9ecee22b291.png',
                  admin: { description: 'Bundled logo path fallback.' }
                }
              ]
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'partnerLogoUpload',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'Footer brand logo upload (overrides URL below).' }
                },
                { name: 'partnerLogoUrl', type: 'text', defaultValue: '/assets/4b3301ff3fc577b5c966e9ecee22b291.png' },
                { name: 'partnerLogoAlt', type: 'text', defaultValue: 'TRICKS – Crafting Confident Communicators' }
              ]
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'defaultOgImageUpload',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'Default social sharing image (1200×630) when a page does not define one.' }
                },
                { name: 'defaultOgImageUrl', type: 'text', defaultValue: '/assets/og-speakup-stepup.png' }
              ]
            },
            {
              name: 'showAnnouncementBar',
              type: 'checkbox',
              defaultValue: true,
              admin: { description: 'Enable or pause the top announcement bar across the website.' }
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'announcementFallbackText',
                  type: 'text',
                  admin: { description: 'Optional evergreen announcement text shown when no timed Offer targets the top bar.' }
                },
                { name: 'announcementFallbackLinkLabel', type: 'text' },
                { name: 'announcementFallbackHref', type: 'text' }
              ]
            }
          ]
        },
        {
          label: 'Navigation & Footer',
          fields: [
            {
              name: 'headerLinks',
              type: 'array',
              admin: { description: 'Top navigation items. Add Sub-Links to turn any link into a dropdown menu.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'href', type: 'text', required: true },
                    { name: 'isGameLink', type: 'checkbox', defaultValue: false },
                    { name: 'openInNewTab', type: 'checkbox', defaultValue: false },
                    {
                      name: 'autoPopulateGamesDropdown',
                      type: 'checkbox',
                      defaultValue: false,
                      admin: { description: 'Automatically list all published Games inside this item’s dropdown menu.' }
                    }
                  ]
                },
                {
                  name: 'subLinks',
                  type: 'array',
                  admin: { description: 'Manual dropdown menu links (shown unless Auto-Populate Games is enabled with no manual override).' },
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'href', type: 'text', required: true },
                    { name: 'badge', type: 'text' },
                    { name: 'openInNewTab', type: 'checkbox', defaultValue: false }
                  ]
                }
              ]
            },
            {
              type: 'row',
              fields: [
                { name: 'headerCtaLabel', type: 'text', defaultValue: 'Book a Demo' },
                { name: 'headerCtaHref', type: 'text', defaultValue: '/book-a-demo' }
              ]
            },
            {
              name: 'footerLinks',
              type: 'array',
              fields: [
                { name: 'label', type: 'text', required: true },
                { name: 'href', type: 'text', required: true },
                { name: 'openInNewTab', type: 'checkbox', defaultValue: false }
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
            { name: 'copyrightText', type: 'text', defaultValue: '© 2026 TRICKS · Crafting Confident Communicators.' },
            {
              name: 'mobileStickyBarEnabled',
              type: 'checkbox',
              defaultValue: true,
              admin: { description: 'Show quick Call / WhatsApp / CTA bar at the bottom on small mobile screens.' }
            },
            {
              type: 'row',
              fields: [
                { name: 'mobileCallLabel', type: 'text', defaultValue: 'Call' },
                { name: 'mobileWhatsappLabel', type: 'text', defaultValue: 'WhatsApp' },
                { name: 'mobilePrimaryCtaLabel', type: 'text', defaultValue: 'Book a Demo' },
                { name: 'mobilePrimaryCtaHref', type: 'text', defaultValue: '/book-a-demo' }
              ]
            }
          ]
        },
        {
          label: 'Theme & Layout',
          fields: [
            {
              name: 'theme',
              type: 'group',
              admin: {
                description:
                  'Customize safe TRICKS design tokens (hex #RRGGBB). Accessible foreground contrast is applied automatically.'
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'brandNavy', type: 'text', defaultValue: '#142340', validate: validateHex },
                    { name: 'brandNavySecondary', type: 'text', defaultValue: '#263B5D', validate: validateHex },
                    { name: 'brandYellow', type: 'text', defaultValue: '#F6C84A', validate: validateHex }
                  ]
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'brandOrange', type: 'text', defaultValue: '#E98B4A', validate: validateHex },
                    { name: 'backgroundPrimary', type: 'text', defaultValue: '#F7F5EF', validate: validateHex },
                    { name: 'surfaceNeutral', type: 'text', defaultValue: '#E8E6DF', validate: validateHex }
                  ]
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'buttonStyle',
                      type: 'select',
                      defaultValue: 'pill',
                      options: [
                        { label: 'Editorial Pill (999px)', value: 'pill' },
                        { label: 'Rounded (14px)', value: 'rounded' },
                        { label: 'Crisp Soft (8px)', value: 'soft' }
                      ]
                    },
                    {
                      name: 'sectionSpacing',
                      type: 'select',
                      defaultValue: 'balanced',
                      options: [
                        { label: 'Airy Editorial', value: 'airy' },
                        { label: 'Balanced (Default)', value: 'balanced' },
                        { label: 'Compact', value: 'compact' }
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          label: 'Forms & System Copy',
          fields: [
            {
              name: 'formsConfig',
              type: 'group',
              admin: {
                description:
                  'Customize field labels, dropdown options (city/institution/learner ranges), and form defaults — all mapped cleanly to HubSpot CRM.'
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'contactNameLabel', type: 'text', defaultValue: 'Contact name *' },
                    { name: 'phoneLabel', type: 'text', defaultValue: 'Phone / WhatsApp' },
                    { name: 'emailLabel', type: 'text', defaultValue: 'Email' }
                  ]
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'institutionNameLabel', type: 'text', defaultValue: 'Institution name *' },
                    { name: 'institutionTypeLabel', type: 'text', defaultValue: 'Institution type *' },
                    { name: 'designationLabel', type: 'text', defaultValue: 'Designation *' }
                  ]
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'cityLabel', type: 'text', defaultValue: 'City *' },
                    { name: 'stateLabel', type: 'text', defaultValue: 'State / Region *' },
                    { name: 'messageLabel', type: 'text', defaultValue: 'Message' }
                  ]
                },
                { name: 'demoOptionalSummary', type: 'text', defaultValue: 'Optional: learner count, demo timing & notes' },
                {
                  name: 'institutionTypeOptions',
                  type: 'array',
                  admin: { description: 'Leave empty to use default School / College / Coaching / Corporate / Other options.' },
                  fields: [
                    { name: 'value', type: 'text', required: true },
                    { name: 'label', type: 'text', required: true }
                  ]
                },
                {
                  name: 'designationOptions',
                  type: 'array',
                  admin: { description: 'Leave empty to use default Principal / Director / HOD / Trainer / Administrator options.' },
                  fields: [
                    { name: 'value', type: 'text', required: true },
                    { name: 'label', type: 'text', required: true }
                  ]
                },
                {
                  name: 'expectedLearnersOptions',
                  type: 'array',
                  admin: { description: 'Leave empty to use default 1-50, 51-200, 201-500, 500+ ranges.' },
                  fields: [{ name: 'label', type: 'text', required: true }]
                },
                {
                  name: 'preferredMethodOptions',
                  type: 'array',
                  fields: [
                    { name: 'value', type: 'text', required: true },
                    { name: 'label', type: 'text', required: true }
                  ]
                },
                {
                  name: 'preferredTimeOptions',
                  type: 'array',
                  fields: [
                    { name: 'value', type: 'text', required: true },
                    { name: 'label', type: 'text', required: true }
                  ]
                },
                {
                  name: 'customStatesCsv',
                  type: 'textarea',
                  admin: { description: 'Optional comma- or newline-separated regions list (leave empty for all 37 Indian States & UTs).' }
                }
              ]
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
                'I agree to be contacted by the TRICKS team regarding my enquiry and accept the Privacy Policy.'
            },
            {
              type: 'row',
              fields: [
                { name: 'thankYouEyebrow', type: 'text', defaultValue: 'DEMO REQUEST RECEIVED' },
                { name: 'thankYouHeading', type: 'text', defaultValue: 'Thank you for booking a demo' },
                { name: 'thankYouHelpHeading', type: 'text', defaultValue: 'Need to reach us sooner?' }
              ]
            },
            {
              type: 'row',
              fields: [
                { name: 'thankYouBackLabel', type: 'text', defaultValue: 'Back to home' },
                { name: 'thankYouSecondaryLabel', type: 'text', defaultValue: 'Explore our games' },
                { name: 'thankYouSecondaryHref', type: 'text', defaultValue: '/games' }
              ]
            },
            {
              type: 'row',
              fields: [
                { name: 'notFoundEyebrow', type: 'text', defaultValue: '404 · PAGE NOT FOUND' },
                { name: 'notFoundHeading', type: 'text', defaultValue: 'We couldn’t find that page' }
              ]
            },
            {
              name: 'notFoundBody',
              type: 'textarea',
              defaultValue:
                'The link may have moved or been mistyped. You can head back to the homepage or book a demo for your institution.'
            },
            {
              type: 'row',
              fields: [
                { name: 'notFoundPrimaryLabel', type: 'text', defaultValue: 'Go to home' },
                { name: 'notFoundPrimaryHref', type: 'text', defaultValue: '/' },
                { name: 'notFoundSecondaryLabel', type: 'text', defaultValue: 'Book a demo' },
                { name: 'notFoundSecondaryHref', type: 'text', defaultValue: '/book-a-demo' }
              ]
            }
          ]
        },
        {
          label: 'Contact, Social & SEO',
          fields: [
            { name: 'contactPersonTitle', type: 'text', defaultValue: 'TRICKS Team' },
            {
              type: 'row',
              fields: [
                { name: 'contactEmail', type: 'email', required: true, defaultValue: 'hello@speakupstepup.com' },
                { name: 'contactPhone', type: 'text', required: true, defaultValue: '+91 88600 50157' },
                { name: 'whatsappNumber', type: 'text', required: true, defaultValue: '918860050157' }
              ]
            },
            { name: 'whatsappPrefill', type: 'text', defaultValue: 'Hi, I’d like to know more about TRICKS learning games' },
            { name: 'regionsServed', type: 'text', defaultValue: 'Our team works in Mumbai, Nashik, Delhi NCR, Haryana, Kerala and Bihar.' },
            { name: 'locationText', type: 'text', defaultValue: 'Igatpuri, Nashik, Maharashtra' },
            {
              type: 'row',
              fields: [
                { name: 'linkedinUrl', type: 'text', defaultValue: 'https://linkedin.com/in/ashishkhurana0608' },
                { name: 'youtubeUrl', type: 'text' }
              ]
            },
            {
              name: 'socialLinks',
              type: 'array',
              fields: [
                { name: 'label', type: 'text', required: true },
                { name: 'href', type: 'text', required: true }
              ]
            },
            { name: 'defaultSeoTitle', type: 'text', defaultValue: 'TRICKS | Classroom & Home Learning Games — Speak Up Step Up & Whaaat!?' },
            {
              name: 'defaultSeoDescription',
              type: 'textarea',
              defaultValue:
                'TRICKS creates thoughtfully designed classroom and home learning games—including Speak Up Step Up and Whaaat!?—that turn passive lessons into active communication.'
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'googleSiteVerification',
                  type: 'text',
                  admin: { description: 'Optional Google Search Console HTML tag verification code (content attribute value).' }
                },
                {
                  name: 'bingSiteVerification',
                  type: 'text',
                  admin: { description: 'Optional Bing Webmaster Tools verification code (msvalidate.01 content value).' }
                }
              ]
            },
            { name: 'plausibleDomain', type: 'text', defaultValue: 'speakupstepup.com' },
            {
              name: 'notificationEmails',
              type: 'text',
              defaultValue: 'hello@speakupstepup.com',
              access: { read: isAdminField }
            }
          ]
        }
      ]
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

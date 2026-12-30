import type { CollectionConfig } from 'payload';
import { createSignedPreviewToken } from '@/lib/cms/previewToken';
import { canEditContent, isPublisherOrAdmin } from '../access';
import { pingIndexNow, recordAuditLog, revalidateCmsCache } from '../audit';
import { ALL_PAGE_BLOCKS } from '../blocks';

/**
 * Scalable product portfolio collection for TRICKS learning games
 * (Speak Up Step Up, Whaaat!?, and future titles).
 * Publishing any new game here automatically generates its route, SEO meta,
 * Schema.org Product/LearningResource graph, sitemap entry, and /llms.txt listing.
 */
export const Games: CollectionConfig = {
  slug: 'games',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'status', 'published', 'sortOrder', 'updatedAt'],
    group: 'Content',
    description:
      'Create or edit any TRICKS game. Publishing automatically generates SEO metadata, Schema.org entities, sitemap.xml, /llms.txt, and IndexNow notifications.',
    livePreview: {
      url: ({ data }) => {
        const slug = String(data?.slug || 'whaaat');
        const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://speakupstepup.com';
        const token = createSignedPreviewToken(`games/${slug}`);
        return `${base}/games/${slug}?preview=${encodeURIComponent(token)}`;
      }
    }
  },
  access: {
    read: () => true,
    create: canEditContent,
    update: canEditContent,
    delete: isPublisherOrAdmin
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview & Identity',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'title', type: 'text', required: true },
                {
                  name: 'slug',
                  type: 'text',
                  required: true,
                  unique: true,
                  index: true,
                  admin: { description: 'URL segment inside /games/[slug], e.g. "speak-up-step-up" or "whaaat".' }
                }
              ]
            },
            {
              type: 'row',
              fields: [
                { name: 'sortOrder', type: 'number', defaultValue: 1, required: true },
                { name: 'published', type: 'checkbox', defaultValue: true },
                {
                  name: 'status',
                  type: 'select',
                  defaultValue: 'available',
                  required: true,
                  options: [
                    { label: 'Available', value: 'available' },
                    { label: 'Partial / Rollout', value: 'partial' },
                    { label: 'Coming Soon', value: 'coming_soon' }
                  ]
                },
                {
                  name: 'accentHex',
                  type: 'text',
                  defaultValue: '#F6C84A',
                  admin: { description: 'Product accent hex (#RRGGBB). Does not alter TRICKS header.' }
                }
              ]
            },
            { name: 'tagline', type: 'text', required: true },
            {
              name: 'shortSummary',
              type: 'textarea',
              required: true,
              admin: {
                description:
                  'Concise 140–160 character summary used as automatic meta description, AI Engine definition, and catalog preview.'
              }
            },
            {
              type: 'row',
              fields: [
                { name: 'ctaLabel', type: 'text', required: true, defaultValue: 'Explore Game' },
                { name: 'ctaHref', type: 'text', required: true, defaultValue: '/book-a-demo' }
              ]
            }
          ]
        },
        {
          label: 'Media & Packaging',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'productLogo', type: 'upload', relationTo: 'media' },
                { name: 'productLogoFallbackUrl', type: 'text' },
                { name: 'productLogoAlt', type: 'text' }
              ]
            },
            {
              type: 'row',
              fields: [
                { name: 'packagingImage', type: 'upload', relationTo: 'media' },
                { name: 'packagingFallbackUrl', type: 'text' },
                { name: 'packagingAlt', type: 'text' }
              ]
            },
            {
              type: 'row',
              fields: [
                { name: 'showcaseImage', type: 'upload', relationTo: 'media' },
                { name: 'showcaseFallbackUrl', type: 'text' },
                { name: 'showcaseAlt', type: 'text' }
              ]
            },
            {
              name: 'gallery',
              type: 'array',
              admin: { description: 'Additional product photos, card spreads, or verified gameplay screenshots.' },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media' },
                { name: 'fallbackUrl', type: 'text' },
                { name: 'alt', type: 'text', required: true },
                { name: 'caption', type: 'text' }
              ]
            }
          ]
        },
        {
          label: 'Formats & Highlights',
          fields: [
            {
              name: 'formats',
              type: 'array',
              minRows: 1,
              fields: [
                {
                  name: 'formatType',
                  type: 'select',
                  required: true,
                  options: [
                    { label: 'Physical', value: 'physical' },
                    { label: 'Hybrid', value: 'hybrid' },
                    { label: 'Online', value: 'online' }
                  ]
                },
                { name: 'availabilityLabel', type: 'text', required: true },
                { name: 'description', type: 'text', required: true },
                { name: 'actionLabel', type: 'text' },
                { name: 'actionHref', type: 'text' }
              ]
            },
            {
              name: 'highlights',
              type: 'array',
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'description', type: 'textarea', required: true }
              ]
            }
          ]
        },
        {
          label: 'SEO & AIO Profile',
          fields: [
            {
              name: 'learningDomain',
              type: 'array',
              admin: {
                description:
                  'Skills / concepts taught (e.g. "Spoken English", "Critical Thinking"). Automatically populates Schema.org teaches + /llms.txt.'
              },
              fields: [{ name: 'skill', type: 'text', required: true }]
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'typicalAgeRange',
                  type: 'text',
                  admin: { description: 'Schema typicalAgeRange (e.g. "10-22" or "8+").' }
                },
                {
                  name: 'playerCountLabel',
                  type: 'text',
                  admin: { description: 'Schema numberOfPlayers (e.g. "2-6 players or classroom teams").' }
                },
                {
                  name: 'sessionDurationLabel',
                  type: 'text',
                  admin: { description: 'Typical round/session duration (e.g. "30-45 minutes").' }
                }
              ]
            },
            {
              name: 'targetAudiences',
              type: 'select',
              hasMany: true,
              options: [
                { label: 'Schools', value: 'Schools' },
                { label: 'Colleges & Universities', value: 'Colleges & Universities' },
                { label: 'Coaching & Training Institutes', value: 'Coaching Institutes' },
                { label: 'Teachers & Facilitators', value: 'Teachers' },
                { label: 'Parents & Families', value: 'Families' },
                { label: 'Individual Learners', value: 'Individuals' }
              ]
            },
            {
              name: 'answerCapsules',
              type: 'array',
              admin: {
                description:
                  'AIO-optimized Question & 40-word Answer pairs rendered clearly on the game page and exported to FAQPage JSON-LD + /llms-full.txt.'
              },
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true }
              ]
            },
            {
              name: 'noindex',
              type: 'checkbox',
              defaultValue: false,
              admin: { description: 'Hide this game from search engines & sitemap.xml while drafting or testing.' }
            }
          ]
        },
        {
          label: 'Custom Page Sections',
          fields: [
            {
              name: 'sections',
              type: 'blocks',
              blocks: ALL_PAGE_BLOCKS,
              admin: {
                description:
                  'Build custom sections on /games/[slug]. Any VideoBlock or HowTurnWorksBlock added here also emits VideoObject / HowTo JSON-LD automatically.'
              }
            }
          ]
        }
      ]
    }
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        await recordAuditLog(req.payload, {
          actorId: req.user?.id,
          actorEmail: req.user?.email,
          action: operation === 'create' ? 'game_created' : 'game_updated',
          collectionSlug: 'games',
          documentId: doc.id,
          summary: `Game "${doc.title}" (/games/${doc.slug}) updated.`
        });
        revalidateCmsCache();
        if (doc.published && !doc.noindex) {
          void pingIndexNow([`/games/${doc.slug}`, '/games', '/sitemap.xml', '/llms.txt']);
        }
      }
    ]
  }
};

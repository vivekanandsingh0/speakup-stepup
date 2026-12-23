import type { CollectionConfig } from 'payload';
import { createSignedPreviewToken } from '@/lib/cms/previewToken';
import { canEditContent, isPublisherOrAdmin } from '../access';
import { recordAuditLog, revalidateCmsCache } from '../audit';
import { ALL_PAGE_BLOCKS } from '../blocks';

/**
 * Scalable product portfolio collection for TRICKS learning games
 * (Speak Up Step Up, Whaaat!?, and future titles).
 */
export const Games: CollectionConfig = {
  slug: 'games',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'status', 'published', 'sortOrder', 'updatedAt'],
    group: 'Content',
    description:
      'Manage existing and new TRICKS games. Configure media, formats, highlights, SEO, or compose full custom landing page sections.',
    livePreview: {
      url: ({ data }) => {
        const slug = String(data?.slug || 'whaaat');
        const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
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
            { name: 'shortSummary', type: 'textarea', required: true },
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
          label: 'Custom Page Sections',
          fields: [
            {
              name: 'sections',
              type: 'blocks',
              blocks: ALL_PAGE_BLOCKS,
              admin: {
                description:
                  'Optional extra blocks rendered on /games/[slug]. Build bespoke galleries, videos, FAQs, comparison tables, or CTAs directly inside this game.'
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
      }
    ]
  }
};

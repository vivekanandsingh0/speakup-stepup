import type { CollectionConfig } from 'payload';
import { canEditContent, isPublisherOrAdmin } from '../access';
import { recordAuditLog, revalidateCmsCache } from '../audit';

/**
 * Scalable product portfolio collection for TRICKS learning games
 * (Speak Up Step Up, Whaaat!?, and future titles).
 */
export const Games: CollectionConfig = {
  slug: 'games',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'status', 'sortOrder', 'updatedAt'],
    group: 'Content'
  },
  access: {
    read: () => true,
    create: canEditContent,
    update: canEditContent,
    delete: isPublisherOrAdmin
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'URL segment inside /games/[slug], e.g. "speak-up-step-up" or "whaaat".' }
    },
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
    { name: 'tagline', type: 'text', required: true },
    { name: 'shortSummary', type: 'textarea', required: true },
    {
      name: 'accentHex',
      type: 'text',
      defaultValue: '#F6C84A',
      admin: { description: 'Product-specific accent color (never recolors the TRICKS parent header).' }
    },
    { name: 'productLogo', type: 'upload', relationTo: 'media' },
    { name: 'productLogoFallbackUrl', type: 'text' },
    { name: 'productLogoAlt', type: 'text' },
    { name: 'packagingImage', type: 'upload', relationTo: 'media' },
    { name: 'packagingFallbackUrl', type: 'text' },
    { name: 'packagingAlt', type: 'text' },
    { name: 'showcaseImage', type: 'upload', relationTo: 'media' },
    { name: 'showcaseFallbackUrl', type: 'text' },
    { name: 'showcaseAlt', type: 'text' },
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
    },
    {
      name: 'gallery',
      type: 'array',
      admin: { description: 'Additional real product photos, card spreads, or verified gameplay screenshots.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'fallbackUrl', type: 'text' },
        { name: 'alt', type: 'text', required: true },
        { name: 'caption', type: 'text' }
      ]
    },
    { name: 'ctaLabel', type: 'text', required: true, defaultValue: 'Explore Game' },
    { name: 'ctaHref', type: 'text', required: true }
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

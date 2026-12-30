import type { CollectionConfig } from 'payload';
import { canEditContent, isPublisherOrAdmin } from '../access';
import { recordAuditLog, revalidateCmsCache } from '../audit';

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'institution', 'consentToPublish', 'sortOrder'],
    group: 'Content'
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true;
      return { consentToPublish: { equals: true } };
    },
    create: canEditContent,
    update: canEditContent,
    delete: isPublisherOrAdmin
  },
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text', required: true },
    { name: 'institution', type: 'text', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    {
      name: 'relatedGames',
      type: 'relationship',
      relationTo: 'games',
      hasMany: true,
      admin: { description: 'Optional: display this educator quote on specific /games/[slug] pages automatically.' }
    },
    {
      name: 'consentToPublish',
      type: 'checkbox',
      defaultValue: false,
      required: true,
      admin: {
        description: 'Testimonial only renders publicly when consentToPublish is true.'
      }
    },
    { name: 'sortOrder', type: 'number', defaultValue: 10 }
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        await recordAuditLog(req.payload, {
          actorId: req.user?.id,
          actorEmail: req.user?.email,
          action: `testimonial_${operation}`,
          collectionSlug: 'testimonials',
          documentId: doc.id,
          summary: `Testimonial by ${doc.name} ${operation}d.`
        });
        revalidateCmsCache();
      }
    ]
  }
};

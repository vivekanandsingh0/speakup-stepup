import type { CollectionConfig } from 'payload';
import { canEditContent, isPublisherOrAdmin } from '../access';
import { pingIndexNow, recordAuditLog, revalidateCmsCache } from '../audit';

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'category', 'sortOrder', 'updatedAt'],
    group: 'Content'
  },
  access: {
    read: () => true,
    create: canEditContent,
    update: canEditContent,
    delete: isPublisherOrAdmin
  },
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'richText', required: true },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'general',
      options: [
        { label: 'General', value: 'general' },
        { label: 'How to Play', value: 'gameplay' },
        { label: 'Schools & Colleges', value: 'institutions' },
        { label: 'App & Kit', value: 'kit_app' }
      ]
    },
    { name: 'sortOrder', type: 'number', defaultValue: 10 },
    {
      name: 'relatedGames',
      type: 'relationship',
      relationTo: 'games',
      hasMany: true,
      admin: {
        description:
          'Link to one or more TRICKS games so this FAQ renders and outputs FAQPage schema on their /games/[slug] pages automatically.'
      }
    },
    {
      name: 'showOnPages',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Resources (/resources)', value: 'resources' },
        { label: 'How to Play (/how-to-play)', value: 'how-to-play' },
        { label: 'For Schools & Colleges (/for-schools-and-colleges)', value: 'for-schools-and-colleges' },
        { label: 'Book a Demo (/book-a-demo)', value: 'book-a-demo' }
      ]
    }
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        await recordAuditLog(req.payload, {
          actorId: req.user?.id,
          actorEmail: req.user?.email,
          action: `faq_${operation}`,
          collectionSlug: 'faqs',
          documentId: doc.id,
          summary: `FAQ "${doc.question}" ${operation}d.`
        });
        revalidateCmsCache();
        void pingIndexNow(['/resources', '/llms.txt']);
      }
    ]
  }
};

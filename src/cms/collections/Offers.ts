import type { CollectionConfig, Where } from 'payload';
import { canEditContent, isPublisherOrAdmin } from '../access';
import { recordAuditLog, revalidateCmsCache } from '../audit';

export const Offers: CollectionConfig = {
  slug: 'offers',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startsAtIst', 'endsAtIst', 'updatedAt'],
    group: 'Content'
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true;
      const nowIso = new Date().toISOString();
      const where: Where = {
        and: [
          { startsAtIst: { less_than_equal: nowIso } },
          { endsAtIst: { greater_than_equal: nowIso } }
        ]
      };
      return where;
    },
    create: canEditContent,
    update: canEditContent,
    delete: isPublisherOrAdmin
  },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'BONUS GIFT' },
    { name: 'title', type: 'text', required: true },
    { name: 'text', type: 'textarea', required: true },
    { name: 'announcementText', type: 'text', admin: { description: 'Short text shown in the top announcement bar when active.' } },
    { name: 'linkLabel', type: 'text', defaultValue: 'Book a free demo' },
    { name: 'linkUrl', type: 'text', defaultValue: '/book-a-demo' },
    {
      name: 'startsAtIst',
      type: 'date',
      required: true,
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Start date/time interpreted in IST (Asia/Kolkata, UTC+05:30).'
      }
    },
    {
      name: 'endsAtIst',
      type: 'date',
      required: true,
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
        description: 'End date/time interpreted in IST (Asia/Kolkata, UTC+05:30). Offer hides automatically after expiry.'
      }
    },
    {
      name: 'placements',
      type: 'select',
      hasMany: true,
      defaultValue: ['announcement_bar', 'home_bonus'],
      options: [
        { label: 'Top Announcement Bar', value: 'announcement_bar' },
        { label: 'Home Bonus Section', value: 'home_bonus' },
        { label: 'Book a Demo Page', value: 'book_a_demo' }
      ]
    }
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.startsAtIst && data?.endsAtIst) {
          const s = new Date(data.startsAtIst).getTime();
          const e = new Date(data.endsAtIst).getTime();
          if (!Number.isNaN(s) && !Number.isNaN(e) && e <= s) {
            throw new Error('Offer end date must be later than the start date.');
          }
        }
        return data;
      }
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        await recordAuditLog(req.payload, {
          actorId: req.user?.id,
          actorEmail: req.user?.email,
          action: `offer_${operation}`,
          collectionSlug: 'offers',
          documentId: doc.id,
          summary: `Offer "${doc.title}" ${operation}d.`
        });
        revalidateCmsCache();
      }
    ]
  }
};

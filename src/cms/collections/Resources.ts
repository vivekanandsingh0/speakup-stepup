import type { CollectionConfig, Where } from 'payload';
import { canEditContent, isPublisherOrAdmin } from '../access';
import { pingIndexNow, recordAuditLog, revalidateCmsCache } from '../audit';

export const Resources: CollectionConfig = {
  slug: 'resources',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'resourceType', 'version', 'published', 'publishedDate'],
    group: 'Content'
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true;
      const where: Where = {
        and: [
          { published: { equals: true } },
          { deletedAt: { exists: false } }
        ]
      };
      return where;
    },
    create: canEditContent,
    update: canEditContent,
    delete: isPublisherOrAdmin
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    {
      name: 'resourceType',
      type: 'select',
      required: true,
      defaultValue: 'pdf',
      options: [
        { label: 'PDF Guide / Sheet', value: 'pdf' },
        { label: 'Video', value: 'video' },
        { label: 'Score Sheet', value: 'sheet' }
      ]
    },
    { name: 'version', type: 'text', defaultValue: 'Version 2' },
    { name: 'publishedDate', type: 'text', defaultValue: '30 November 2026' },
    { name: 'file', type: 'upload', relationTo: 'media' },
    { name: 'fallbackUrl', type: 'text', admin: { description: 'Static path fallback if using bundled asset (e.g. /assets/b43a94b5063135fa36378e4172a123ad.pdf).' } },
    { name: 'downloadFilename', type: 'text', defaultValue: 'Speak-Up-Step-Up-User-Guide-v2.pdf' },
    { name: 'fileSizeLabel', type: 'text', defaultValue: '4.6 MB' },
    { name: 'videoUrl', type: 'text' },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'guide',
      options: [
        { label: 'User Guide', value: 'guide' },
        { label: 'Score Sheets', value: 'sheets' },
        { label: 'Demo Videos', value: 'videos' }
      ]
    },
    { name: 'published', type: 'checkbox', defaultValue: true },
    {
      name: 'relatedGames',
      type: 'relationship',
      relationTo: 'games',
      hasMany: true,
      admin: {
        description: 'Link this guide to one or more Games so it auto-appears in downloads and DigitalDocument schema on /games/[slug].'
      }
    },
    { name: 'deletedAt', type: 'date', admin: { readOnly: true } }
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (data?.file) {
          try {
            const mediaDoc = await req.payload.findByID({
              collection: 'media',
              id: typeof data.file === 'object' ? data.file.id : data.file,
              overrideAccess: true
            });
            if (mediaDoc?.filesize) {
              const mb = (mediaDoc.filesize / (1024 * 1024)).toFixed(1);
              data.fileSizeLabel = `${mb} MB`;
            }
          } catch {
            // ignore lookup error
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
          action: `resource_${operation}`,
          collectionSlug: 'resources',
          documentId: doc.id,
          summary: `Resource "${doc.title}" ${operation}d.`
        });
        revalidateCmsCache();
        void pingIndexNow(['/resources', '/llms.txt']);
      }
    ]
  }
};

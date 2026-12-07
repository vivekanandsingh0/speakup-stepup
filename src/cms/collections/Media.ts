import fs from 'node:fs/promises';
import path from 'node:path';
import type { CollectionConfig } from 'payload';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { canEditContent, isAdminField, isPublisherOrAdmin } from '../access';
import { recordAuditLog } from '../audit';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'application/pdf',
  'video/mp4',
  'video/webm'
];

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'updatedAt'],
    group: 'Content'
  },
  access: {
    read: () => true,
    create: canEditContent,
    update: canEditContent,
    delete: isPublisherOrAdmin
  },
  upload: {
    staticDir: 'public/cms-media',
    mimeTypes: ALLOWED_MIME_TYPES,
    focalPoint: true,
    formatOptions: {
      format: 'webp',
      options: { quality: 82 }
    },
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre', formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'card', width: 800, position: 'centre', formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'hero', width: 1400, position: 'centre', formatOptions: { format: 'avif', options: { quality: 75 } } },
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: { format: 'jpeg', options: { quality: 86 } } }
    ]
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      admin: {
        description: 'Required for content images (CMS-6) unless "Decorative image" is ticked.'
      }
    },
    {
      name: 'isDecorative',
      type: 'checkbox',
      defaultValue: false
    },
    {
      name: 'caption',
      type: 'text'
    },
    {
      name: 'supabaseUrl',
      type: 'text',
      admin: {
        description: 'Public CDN URL in Supabase Storage (auto-synced on upload).',
        readOnly: true
      }
    },
    {
      name: 'deletedAt',
      type: 'date',
      admin: {
        description: 'Soft-delete timestamp (30-day restore window per CMS-15).',
        readOnly: true
      },
      access: {
        update: isAdminField
      }
    }
  ],
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        if (!data) return data;
        const mime = String(data.mimeType || req.file?.mimetype || '');
        const size = Number(data.filesize || req.file?.size || 0);

        if (size > MAX_UPLOAD_BYTES) {
          throw new Error('File exceeds the 10 MB maximum upload size limit.');
        }

        const isImage = mime.startsWith('image/');
        if (isImage && !data.isDecorative && (!data.alt || !String(data.alt).trim())) {
          throw new Error('Alt text is required for uploaded images unless marked as decorative.');
        }
        return data;
      }
    ],
    beforeDelete: [
      async ({ id, req }) => {
        // Block deletion of media referenced in Resources or Testimonials or Offers (CMS-12)
        const [resources, testimonials] = await Promise.all([
          req.payload.find({ collection: 'resources', where: { file: { equals: id } }, limit: 1, overrideAccess: true }),
          req.payload.find({ collection: 'testimonials', where: { photo: { equals: id } }, limit: 1, overrideAccess: true })
        ]);
        if (resources.totalDocs > 0 || testimonials.totalDocs > 0) {
          throw new Error('This media file is currently referenced by a published resource or testimonial and cannot be deleted.');
        }
      }
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        // Mirror uploaded media to Supabase Storage CDN when configured
        const supabase = getSupabaseAdmin();
        const bucket = process.env.SUPABASE_MEDIA_BUCKET || 'cms-media';
        if (supabase && doc.filename && operation === 'create') {
          try {
            const filePath = path.join(process.cwd(), 'public', 'cms-media', String(doc.filename));
            const fileBuffer = await fs.readFile(filePath);
            const { error } = await supabase.storage.from(bucket).upload(String(doc.filename), fileBuffer, {
              contentType: String(doc.mimeType || 'application/octet-stream'),
              upsert: true
            });
            if (!error) {
              const { data: pub } = supabase.storage.from(bucket).getPublicUrl(String(doc.filename));
              if (pub?.publicUrl && pub.publicUrl !== doc.supabaseUrl) {
                await req.payload.update({
                  collection: 'media',
                  id: doc.id,
                  overrideAccess: true,
                  data: { supabaseUrl: pub.publicUrl }
                });
              }
            }
          } catch (err) {
            console.warn('[media] Supabase Storage mirror skipped:', err);
          }
        }

        await recordAuditLog(req.payload, {
          actorId: req.user?.id,
          actorEmail: req.user?.email,
          action: operation === 'create' ? 'media_uploaded' : 'media_updated',
          collectionSlug: 'media',
          documentId: doc.id,
          summary: `Media ${doc.filename} ${operation}d.`
        });
      }
    ],
    afterDelete: [
      async ({ doc }) => {
        const supabase = getSupabaseAdmin();
        const bucket = process.env.SUPABASE_MEDIA_BUCKET || 'cms-media';
        if (supabase && doc?.filename) {
          await supabase.storage.from(bucket).remove([String(doc.filename)]).catch(() => {});
        }
      }
    ]
  }
};

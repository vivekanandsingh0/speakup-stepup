import type { CollectionConfig } from 'payload';
import { createSignedPreviewToken } from '@/lib/cms/previewToken';
import { canEditContent, canPublishField, getUserRole, isPublisherOrAdmin, publishedOrEditor } from '../access';
import { pingIndexNow, recordAuditLog, revalidateCmsCache } from '../audit';
import { ALL_PAGE_BLOCKS } from '../blocks';

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'reviewStatus', 'updatedAt'],
    group: 'Content',
    livePreview: {
      url: ({ data }) => {
        const slug = String(data?.slug || 'home');
        const path = slug === 'home' ? '/' : `/${slug}`;
        const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
        const token = createSignedPreviewToken(slug);
        return `${base}${path}?preview=${encodeURIComponent(token)}`;
      }
    }
  },
  versions: {
    maxPerDoc: 25,
    drafts: {
      autosave: {
        interval: 800
      },
      schedulePublish: true
    }
  },
  access: {
    read: publishedOrEditor,
    create: canEditContent,
    update: canEditContent,
    delete: isPublisherOrAdmin
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'Use "home" for /, or lowercase hyphenated paths like "how-to-play", "book-a-demo/thank-you".'
      },
      validate: (val: string | null | undefined) => {
        if (!val) return 'Slug is required.';
        if (val === 'home') return true;
        if (!/^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(val)) {
          return 'Slug must be lowercase letters, numbers, hyphens, or "/" (e.g. "book-a-demo/thank-you").';
        }
        return true;
      }
    },
    {
      name: 'reviewStatus',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Submitted for Review', value: 'in_review' },
        { label: 'Approved', value: 'approved' }
      ]
    },
    {
      name: 'reviewComment',
      type: 'textarea',
      access: {
        update: canPublishField
      }
    },
    {
      name: 'canonicalOverride',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Optional custom canonical URL override (SEO-4).'
      }
    },
    {
      name: 'noindex',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Set true for confirmation/thank-you or private pages (SEO-8).'
      }
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar'
      }
    },
    {
      name: 'deletedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Soft-delete timestamp (30-day restore window per CMS-15).'
      }
    },
    {
      name: 'blocks',
      type: 'blocks',
      blocks: ALL_PAGE_BLOCKS
    }
  ],
  hooks: {
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        // Server-side enforcement: Editors cannot publish (CMS-1, Acceptance criteria)
        const role = getUserRole(req.user);
        if (role === 'editor' && data?._status === 'published') {
          throw new Error('Editors cannot publish directly. Set Review Status to "Submitted for Review" for a Publisher or Admin.');
        }

        if (data?._status === 'published' && !data.publishedAt) {
          data.publishedAt = new Date().toISOString();
        }

        if (originalDoc?._status === 'published' && originalDoc.slug && data?.slug && originalDoc.slug !== data.slug) {
          (req.context as Record<string, unknown>).previousPublishedSlug = originalDoc.slug;
        }
        return data;
      }
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const prevSlug = (req.context as Record<string, unknown>)?.previousPublishedSlug as string | undefined;
        if (prevSlug && prevSlug !== doc.slug) {
          const fromPath = prevSlug === 'home' ? '/' : `/${prevSlug}`;
          const toPath = doc.slug === 'home' ? '/' : `/${doc.slug}`;
          try {
            await req.payload.create({
              collection: 'redirects',
              overrideAccess: true,
              data: {
                from: fromPath,
                to: { type: 'custom', url: toPath },
                type: '301'
              }
            });
          } catch (err) {
            console.warn('[redirects] could not create auto-301:', err);
          }
        }

        const action =
          doc._status === 'published' && previousDoc?._status !== 'published'
            ? 'page_published'
            : doc._status === 'draft' && previousDoc?._status === 'published'
              ? 'page_unpublished'
              : operation === 'create'
                ? 'page_created'
                : 'page_updated';

        await recordAuditLog(req.payload, {
          actorId: req.user?.id,
          actorEmail: req.user?.email,
          action,
          collectionSlug: 'pages',
          documentId: doc.id,
          summary: `Page "${doc.title}" (/${doc.slug === 'home' ? '' : doc.slug}) ${action.replace('page_', '')}.`
        });

        revalidateCmsCache();
        if (doc._status === 'published' && !doc.noindex) {
          const urlPath = doc.slug === 'home' ? '/' : `/${doc.slug}`;
          void pingIndexNow([urlPath, '/sitemap.xml', '/llms.txt']);
        }
      }
    ],
    beforeDelete: [
      async ({ id, req }) => {
        // CMS-12: Warn/block deleting a page referenced in global navigation
        const doc = await req.payload.findByID({ collection: 'pages', id, overrideAccess: true });
        const settings = await req.payload.findGlobal({ slug: 'site-settings', overrideAccess: true });
        const pagePath = doc.slug === 'home' ? '/' : `/${doc.slug}`;
        const navItems = (settings?.headerLinks as Array<{ href?: string }> | undefined) || [];
        const footerItems = (settings?.footerLinks as Array<{ href?: string }> | undefined) || [];
        const inNav = [...navItems, ...footerItems].some(item => item.href === pagePath);
        if (inNav) {
          throw new Error(`Page "${pagePath}" is currently linked in Global Navigation or Footer. Remove the link before deleting.`);
        }
      }
    ]
  }
};

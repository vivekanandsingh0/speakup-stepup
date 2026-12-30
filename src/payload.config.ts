import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { isAdmin, isPublisherOrAdmin } from './cms/access';
import { AuditLogs } from './cms/collections/AuditLogs';
import { Enquiries } from './cms/collections/Enquiries';
import { Faqs } from './cms/collections/Faqs';
import { Games } from './cms/collections/Games';
import { Media } from './cms/collections/Media';
import { Offers } from './cms/collections/Offers';
import { Pages } from './cms/collections/Pages';
import { Resources } from './cms/collections/Resources';
import { Testimonials } from './cms/collections/Testimonials';
import { Users } from './cms/collections/Users';
import { SiteSettings } from './cms/globals/SiteSettings';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const dbUri = process.env.DATABASE_URI || '';
const isSupabaseDb = /supabase\.(co|com)/i.test(dbUri);
const isProductionRuntime =
  process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build';
const payloadSecret = process.env.PAYLOAD_SECRET?.trim() || '';

if (isProductionRuntime && (!payloadSecret || payloadSecret.length < 32 || payloadSecret.includes('dev-only'))) {
  throw new Error('PAYLOAD_SECRET must be set to a strong >= 32 character random secret in production.');
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname)
    },
    meta: {
      titleSuffix: ' — TRICKS CMS'
    },
    components: {
      beforeDashboard: ['@/components/admin/TricksAdminDashboard#TricksAdminDashboard']
    }
  },
  collections: [Users, Pages, Games, Media, Faqs, Testimonials, Offers, Resources, Enquiries, AuditLogs],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: payloadSecret || 'dev-only-secret-change-in-production',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts')
  },
  db: postgresAdapter({
    // Prevent Payload dev-mode auto schema push across 215 tables on every cold start
    // (which can time out over Supabase Session Pooler and emit unhandledRejection: undefined).
    // Opt in explicitly with PAYLOAD_PUSH=true when modifying CMS schema locally.
    push: process.env.PAYLOAD_PUSH === 'true',
    pool: {
      connectionString: dbUri,
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 15_000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10_000,
      ssl: isSupabaseDb ? { rejectUnauthorized: false } : undefined
    }
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['pages', 'games'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title || 'TRICKS'} | TRICKS`,
      generateDescription: ({ doc }) =>
        (doc?.meta as { description?: string } | undefined)?.description ||
        (doc?.shortSummary as string | undefined) ||
        'TRICKS creates thoughtfully designed classroom and home learning games — home of Speak Up Step Up and Whaaat!?.'
    }),
    redirectsPlugin({
      collections: ['pages'],
      redirectTypes: ['301', '302'],
      overrides: {
        access: {
          read: () => true,
          create: isPublisherOrAdmin,
          update: isPublisherOrAdmin,
          delete: isAdmin
        },
        admin: {
          group: 'Content'
        }
      }
    })
  ]
});

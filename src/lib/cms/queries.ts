import config from '@payload-config';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import { isOfferActive, type OfferRecord } from './offers';

export interface CmsPageDoc {
  id: string | number;
  title: string;
  slug: string;
  _status?: string;
  noindex?: boolean | null;
  canonicalOverride?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  meta?: {
    title?: string | null;
    description?: string | null;
    image?: { url?: string | null; alt?: string | null } | number | string | null;
  } | null;
  blocks?: Array<Record<string, unknown>> | null;
}

export interface CmsSiteSettings {
  siteName: string;
  tagline?: string | null;
  logoUrl?: string | null;
  partnerLogoUrl?: string | null;
  partnerLogoAlt?: string | null;
  headerLinks?: Array<{ label: string; href: string; isGameLink?: boolean | null }> | null;
  headerCtaLabel?: string | null;
  headerCtaHref?: string | null;
  footerLinks?: Array<{ label: string; href: string }> | null;
  legalLinks?: Array<{ label: string; href: string }> | null;
  copyrightText?: string | null;
  contactPersonTitle?: string | null;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  whatsappPrefill?: string | null;
  regionsServed?: string | null;
  locationText?: string | null;
  linkedinUrl?: string | null;
  youtubeUrl?: string | null;
  defaultSeoTitle?: string | null;
  defaultSeoDescription?: string | null;
  defaultOgImageUrl?: string | null;
  plausibleDomain?: string | null;
  enquirySuccessSla: string;
  consentNoticeVersion?: string | null;
  consentNoticeText?: string | null;
}

const hasDatabase = () => {
  const uri = process.env.DATABASE_URI?.trim() || '';
  return Boolean(uri.length > 0 && !uri.includes('[YOUR-DATABASE-PASSWORD]'));
};

export const getSiteSettings = unstable_cache(
  async (): Promise<CmsSiteSettings | null> => {
    if (!hasDatabase()) return null;
    try {
      const payload = await getPayload({ config });
      const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true });
      return settings as unknown as CmsSiteSettings;
    } catch (err) {
      console.error('[cms] getSiteSettings failed:', err);
      return null;
    }
  },
  ['cms-site-settings'],
  { tags: ['cms'], revalidate: 60 }
);

export const getPageBySlug = async (slug: string, isPreview = false): Promise<CmsPageDoc | null> => {
  if (!hasDatabase()) return null;

  if (isPreview) {
    try {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'pages',
        draft: true,
        limit: 1,
        depth: 2,
        where: {
          and: [
            { slug: { equals: slug } },
            { deletedAt: { exists: false } }
          ]
        }
      });
      return (res.docs[0] as unknown as CmsPageDoc) ?? null;
    } catch (err) {
      console.error('[cms] getPageBySlug(preview) failed:', err);
      return null;
    }
  }

  return unstable_cache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const res = await payload.find({
          collection: 'pages',
          draft: false,
          limit: 1,
          depth: 2,
          where: {
            and: [
              { slug: { equals: slug } },
              { _status: { equals: 'published' } },
              { deletedAt: { exists: false } }
            ]
          }
        });
        return (res.docs[0] as unknown as CmsPageDoc) ?? null;
      } catch (err) {
        console.error(`[cms] getPageBySlug(${slug}) failed:`, err);
        return null;
      }
    },
    [`cms-page-${slug}`],
    { tags: ['cms'], revalidate: 60 }
  )();
};

export const getActiveOffers = async (placement?: string): Promise<OfferRecord[]> => {
  if (!hasDatabase()) return [];
  const all = await unstable_cache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const res = await payload.find({ collection: 'offers', limit: 20, overrideAccess: true });
        return res.docs as unknown as OfferRecord[];
      } catch (err) {
        console.error('[cms] getActiveOffers failed:', err);
        return [];
      }
    },
    ['cms-offers'],
    { tags: ['cms'], revalidate: 60 }
  )();

  const now = new Date();
  return all.filter(o => {
    if (!isOfferActive(o, now)) return false;
    if (placement && Array.isArray(o.placements) && !o.placements.includes(placement)) return false;
    return true;
  });
};

export const getFaqs = unstable_cache(
  async (pageSlug?: string) => {
    if (!hasDatabase()) return [];
    try {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'faqs',
        sort: 'sortOrder',
        limit: 100,
        overrideAccess: true
      });
      const docs = res.docs as unknown as Array<{
        id: string;
        question: string;
        answer: unknown;
        category?: string;
        showOnPages?: string[];
      }>;
      if (!pageSlug) return docs;
      return docs.filter(d => !d.showOnPages?.length || d.showOnPages.includes(pageSlug));
    } catch (err) {
      console.error('[cms] getFaqs failed:', err);
      return [];
    }
  },
  ['cms-faqs'],
  { tags: ['cms'], revalidate: 60 }
);

export const getTestimonials = unstable_cache(
  async () => {
    if (!hasDatabase()) return [];
    try {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'testimonials',
        sort: 'sortOrder',
        limit: 50,
        where: { consentToPublish: { equals: true } },
        overrideAccess: true
      });
      return res.docs as unknown as Array<{
        id: string;
        quote: string;
        name: string;
        role: string;
        institution: string;
        photo?: { url?: string; alt?: string } | null;
      }>;
    } catch (err) {
      console.error('[cms] getTestimonials failed:', err);
      return [];
    }
  },
  ['cms-testimonials'],
  { tags: ['cms'], revalidate: 60 }
);

export const getResources = unstable_cache(
  async () => {
    if (!hasDatabase()) return [];
    try {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'resources',
        limit: 50,
        where: {
          and: [{ published: { equals: true } }, { deletedAt: { exists: false } }]
        },
        overrideAccess: true
      });
      return res.docs as unknown as Array<{
        id: string;
        title: string;
        description: string;
        resourceType: string;
        version?: string;
        publishedDate?: string;
        file?: { url?: string; filename?: string } | null;
        fallbackUrl?: string;
        downloadFilename?: string;
        fileSizeLabel?: string;
        videoUrl?: string;
        category?: string;
      }>;
    } catch (err) {
      console.error('[cms] getResources failed:', err);
      return [];
    }
  },
  ['cms-resources'],
  { tags: ['cms'], revalidate: 60 }
);

export const getAllPublishedPages = async (): Promise<CmsPageDoc[]> => {
  if (!hasDatabase()) return [];
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: 'pages',
      draft: false,
      limit: 200,
      where: {
        and: [{ _status: { equals: 'published' } }, { deletedAt: { exists: false } }]
      },
      overrideAccess: true
    });
    return res.docs as unknown as CmsPageDoc[];
  } catch {
    return [];
  }
};

export const getRedirectForPath = async (pathname: string): Promise<{ to: string; status: 301 | 302 } | null> => {
  if (!hasDatabase()) return null;
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: 'redirects',
      limit: 1,
      where: { from: { equals: pathname } },
      overrideAccess: true
    });
    const r = res.docs[0] as unknown as {
      type?: string;
      to?: { type?: string; url?: string; reference?: { value?: { slug?: string } | string } };
    } | undefined;
    if (!r || !r.to) return null;
    const status = r.type === '302' ? 302 : 301;
    if (r.to.type === 'custom' && r.to.url) {
      return { to: r.to.url, status };
    }
    const refVal = r.to.reference?.value;
    if (typeof refVal === 'object' && refVal?.slug) {
      return { to: refVal.slug === 'home' ? '/' : `/${refVal.slug}`, status };
    }
    return null;
  } catch {
    return null;
  }
};

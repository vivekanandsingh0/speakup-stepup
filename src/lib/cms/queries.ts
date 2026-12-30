import config from '@payload-config';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import { cache } from 'react';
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
    image?: { url?: string | null; supabaseUrl?: string | null; alt?: string | null } | number | string | null;
  } | null;
  blocks?: Array<Record<string, unknown>> | null;
}

export interface MediaRef {
  url?: string | null;
  supabaseUrl?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface CmsNavSubLink {
  label: string;
  href: string;
  badge?: string | null;
  openInNewTab?: boolean | null;
}

export interface CmsNavLink {
  label: string;
  href: string;
  isGameLink?: boolean | null;
  openInNewTab?: boolean | null;
  autoPopulateGamesDropdown?: boolean | null;
  subLinks?: CmsNavSubLink[] | null;
}

export interface CmsThemeSettings {
  brandNavy?: string | null;
  brandNavySecondary?: string | null;
  brandYellow?: string | null;
  brandOrange?: string | null;
  backgroundPrimary?: string | null;
  surfaceNeutral?: string | null;
  buttonStyle?: 'pill' | 'rounded' | 'soft' | null;
  sectionSpacing?: 'airy' | 'balanced' | 'compact' | null;
}

export interface CmsFormsConfig {
  contactNameLabel?: string | null;
  phoneLabel?: string | null;
  emailLabel?: string | null;
  institutionNameLabel?: string | null;
  institutionTypeLabel?: string | null;
  designationLabel?: string | null;
  cityLabel?: string | null;
  stateLabel?: string | null;
  messageLabel?: string | null;
  demoOptionalSummary?: string | null;
  institutionTypeOptions?: Array<{ value: string; label: string }> | null;
  designationOptions?: Array<{ value: string; label: string }> | null;
  expectedLearnersOptions?: Array<{ label: string }> | null;
  preferredMethodOptions?: Array<{ value: string; label: string }> | null;
  preferredTimeOptions?: Array<{ value: string; label: string }> | null;
  customStatesCsv?: string | null;
}

export interface CmsSiteSettings {
  siteName: string;
  tagline?: string | null;
  logoUpload?: MediaRef | null;
  logoUrl?: string | null;
  partnerLogoUpload?: MediaRef | null;
  partnerLogoUrl?: string | null;
  partnerLogoAlt?: string | null;
  defaultOgImageUpload?: MediaRef | null;
  defaultOgImageUrl?: string | null;
  showAnnouncementBar?: boolean | null;
  announcementFallbackText?: string | null;
  announcementFallbackLinkLabel?: string | null;
  announcementFallbackHref?: string | null;
  headerLinks?: CmsNavLink[] | null;
  headerCtaLabel?: string | null;
  headerCtaHref?: string | null;
  footerLinks?: Array<{ label: string; href: string; openInNewTab?: boolean | null }> | null;
  legalLinks?: Array<{ label: string; href: string }> | null;
  copyrightText?: string | null;
  mobileStickyBarEnabled?: boolean | null;
  mobileCallLabel?: string | null;
  mobileWhatsappLabel?: string | null;
  mobilePrimaryCtaLabel?: string | null;
  mobilePrimaryCtaHref?: string | null;
  theme?: CmsThemeSettings | null;
  formsConfig?: CmsFormsConfig | null;
  thankYouEyebrow?: string | null;
  thankYouHeading?: string | null;
  thankYouHelpHeading?: string | null;
  thankYouBackLabel?: string | null;
  thankYouSecondaryLabel?: string | null;
  thankYouSecondaryHref?: string | null;
  notFoundEyebrow?: string | null;
  notFoundHeading?: string | null;
  notFoundBody?: string | null;
  notFoundPrimaryLabel?: string | null;
  notFoundPrimaryHref?: string | null;
  notFoundSecondaryLabel?: string | null;
  notFoundSecondaryHref?: string | null;
  contactPersonTitle?: string | null;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  whatsappPrefill?: string | null;
  regionsServed?: string | null;
  locationText?: string | null;
  linkedinUrl?: string | null;
  youtubeUrl?: string | null;
  socialLinks?: Array<{ label: string; href: string }> | null;
  defaultSeoTitle?: string | null;
  defaultSeoDescription?: string | null;
  googleSiteVerification?: string | null;
  bingSiteVerification?: string | null;
  plausibleDomain?: string | null;
  enquirySuccessSla: string;
  consentNoticeVersion?: string | null;
  consentNoticeText?: string | null;
}

const hasDatabase = () => {
  const uri = process.env.DATABASE_URI?.trim() || '';
  return Boolean(uri.length > 0 && !uri.includes('[YOUR-DATABASE-PASSWORD]'));
};

function formatErr(err: unknown): string {
  if (err instanceof Error) return err.message || err.name;
  if (err === null || err === undefined) return 'Transient connection closed';
  return String(err);
}

/**
 * Retries transient Postgres/Supabase idle-socket failures once before propagating.
 * Intentionally throws on persistent error so `unstable_cache` never caches `null` or `[]`.
 */
async function withDbRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (firstErr) {
    await new Promise(resolve => setTimeout(resolve, 150));
    try {
      return await fn();
    } catch {
      throw firstErr instanceof Error ? firstErr : new Error(formatErr(firstErr));
    }
  }
}

const fetchSiteSettingsCached = unstable_cache(
  async (): Promise<CmsSiteSettings | null> =>
    withDbRetry(async () => {
      const payload = await getPayload({ config });
      const settings = await payload.findGlobal({ slug: 'site-settings', depth: 2, overrideAccess: true });
      return settings as unknown as CmsSiteSettings;
    }),
  ['cms-site-settings'],
  { tags: ['cms'], revalidate: 60 }
);

export const getSiteSettings = cache(async (): Promise<CmsSiteSettings | null> => {
  if (!hasDatabase()) return null;
  try {
    return await fetchSiteSettingsCached();
  } catch (err) {
    console.error('[cms] getSiteSettings failed:', formatErr(err));
    return null;
  }
});

const fetchPublishedPageCached = unstable_cache(
  async (slug: string): Promise<CmsPageDoc | null> =>
    withDbRetry(async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'pages',
        draft: false,
        limit: 1,
        depth: 2,
        overrideAccess: true,
        where: {
          and: [
            { slug: { equals: slug } },
            { _status: { equals: 'published' } },
            { deletedAt: { exists: false } }
          ]
        }
      });
      return (res.docs[0] as unknown as CmsPageDoc) ?? null;
    }),
  ['cms-page-by-slug'],
  { tags: ['cms'], revalidate: 60 }
);

export const getPageBySlug = cache(async (slug: string, isPreview = false): Promise<CmsPageDoc | null> => {
  if (!hasDatabase()) return null;

  if (isPreview) {
    try {
      return await withDbRetry(async () => {
        const payload = await getPayload({ config });
        const res = await payload.find({
          collection: 'pages',
          draft: true,
          limit: 1,
          depth: 2,
          overrideAccess: true,
          where: {
            and: [
              { slug: { equals: slug } },
              { deletedAt: { exists: false } }
            ]
          }
        });
        return (res.docs[0] as unknown as CmsPageDoc) ?? null;
      });
    } catch (err) {
      console.error('[cms] getPageBySlug(preview) failed:', formatErr(err));
      return null;
    }
  }

  try {
    return await fetchPublishedPageCached(slug);
  } catch (err) {
    console.error(`[cms] getPageBySlug(${slug}) failed:`, formatErr(err));
    return null;
  }
});

const fetchOffersCached = unstable_cache(
  async (): Promise<OfferRecord[]> =>
    withDbRetry(async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({ collection: 'offers', limit: 20, overrideAccess: true });
      return res.docs as unknown as OfferRecord[];
    }),
  ['cms-offers'],
  { tags: ['cms'], revalidate: 60 }
);

export const getActiveOffers = cache(async (placement?: string): Promise<OfferRecord[]> => {
  if (!hasDatabase()) return [];
  let all: OfferRecord[] = [];
  try {
    all = await fetchOffersCached();
  } catch (err) {
    console.error('[cms] getActiveOffers failed:', formatErr(err));
    return [];
  }

  const now = new Date();
  return all.filter(o => {
    if (!isOfferActive(o, now)) return false;
    if (placement && Array.isArray(o.placements) && !o.placements.includes(placement)) return false;
    return true;
  });
});

export type RelatedGameRef = string | number | { id: string | number; slug?: string | null };

function matchesGameRelation(
  relatedGames: RelatedGameRef[] | null | undefined,
  gameId: string | number,
  gameSlug: string
): boolean {
  if (!Array.isArray(relatedGames) || relatedGames.length === 0) return false;
  return relatedGames.some(ref => {
    if (ref && typeof ref === 'object') {
      return String(ref.id) === String(gameId) || ref.slug === gameSlug;
    }
    return String(ref) === String(gameId);
  });
}

export interface FaqDoc {
  id: string;
  question: string;
  answer: unknown;
  category?: string;
  relatedGames?: RelatedGameRef[] | null;
  showOnPages?: string[];
}

const fetchFaqsCached = unstable_cache(
  async (): Promise<FaqDoc[]> =>
    withDbRetry(async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'faqs',
        sort: 'sortOrder',
        depth: 1,
        limit: 100,
        overrideAccess: true
      });
      return res.docs as unknown as FaqDoc[];
    }),
  ['cms-faqs'],
  { tags: ['cms'], revalidate: 60 }
);

export const getFaqs = cache(async (pageSlug?: string): Promise<FaqDoc[]> => {
  if (!hasDatabase()) return [];
  try {
    const docs = await fetchFaqsCached();
    if (!pageSlug) return docs;
    return docs.filter(d => !d.showOnPages?.length || d.showOnPages.includes(pageSlug));
  } catch (err) {
    console.error('[cms] getFaqs failed:', formatErr(err));
    return [];
  }
});

export const getFaqsForGame = cache(async (gameId: string | number, gameSlug: string): Promise<FaqDoc[]> => {
  const docs = await getFaqs();
  return docs.filter(d => matchesGameRelation(d.relatedGames, gameId, gameSlug));
});

export interface TestimonialDoc {
  id: string;
  quote: string;
  name: string;
  role: string;
  institution: string;
  photo?: { url?: string; supabaseUrl?: string; alt?: string } | null;
  relatedGames?: RelatedGameRef[] | null;
}

const fetchTestimonialsCached = unstable_cache(
  async (): Promise<TestimonialDoc[]> =>
    withDbRetry(async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'testimonials',
        sort: 'sortOrder',
        depth: 1,
        limit: 50,
        where: { consentToPublish: { equals: true } },
        overrideAccess: true
      });
      return res.docs as unknown as TestimonialDoc[];
    }),
  ['cms-testimonials'],
  { tags: ['cms'], revalidate: 60 }
);

export const getTestimonials = cache(async (): Promise<TestimonialDoc[]> => {
  if (!hasDatabase()) return [];
  try {
    return await fetchTestimonialsCached();
  } catch (err) {
    console.error('[cms] getTestimonials failed:', formatErr(err));
    return [];
  }
});

export const getTestimonialsForGame = cache(async (gameId: string | number, gameSlug: string): Promise<TestimonialDoc[]> => {
  const docs = await getTestimonials();
  return docs.filter(d => matchesGameRelation(d.relatedGames, gameId, gameSlug));
});

export interface ResourceDoc {
  id: string;
  title: string;
  description: string;
  resourceType: string;
  version?: string;
  publishedDate?: string;
  file?: { url?: string; supabaseUrl?: string; filename?: string } | null;
  fallbackUrl?: string;
  downloadFilename?: string;
  fileSizeLabel?: string;
  videoUrl?: string;
  category?: string;
  relatedGames?: RelatedGameRef[] | null;
}

const fetchResourcesCached = unstable_cache(
  async (): Promise<ResourceDoc[]> =>
    withDbRetry(async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'resources',
        depth: 1,
        limit: 50,
        where: {
          and: [{ published: { equals: true } }, { deletedAt: { exists: false } }]
        },
        overrideAccess: true
      });
      return res.docs as unknown as ResourceDoc[];
    }),
  ['cms-resources'],
  { tags: ['cms'], revalidate: 60 }
);

export const getResources = cache(async (): Promise<ResourceDoc[]> => {
  if (!hasDatabase()) return [];
  try {
    return await fetchResourcesCached();
  } catch (err) {
    console.error('[cms] getResources failed:', formatErr(err));
    return [];
  }
});

export const getResourcesForGame = cache(async (gameId: string | number, gameSlug: string): Promise<ResourceDoc[]> => {
  const docs = await getResources();
  return docs.filter(d => matchesGameRelation(d.relatedGames, gameId, gameSlug));
});

export const getAllPublishedPages = async (): Promise<CmsPageDoc[]> => {
  if (!hasDatabase()) return [];
  try {
    return await withDbRetry(async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'pages',
        draft: false,
        limit: 200,
        overrideAccess: true,
        where: {
          and: [{ _status: { equals: 'published' } }, { deletedAt: { exists: false } }]
        }
      });
      return res.docs as unknown as CmsPageDoc[];
    });
  } catch {
    return [];
  }
};

export interface CmsGameFormat {
  formatType: 'physical' | 'hybrid' | 'online';
  availabilityLabel: string;
  description: string;
  actionLabel?: string | null;
  actionHref?: string | null;
}

export interface CmsGameDoc {
  id: string | number;
  title: string;
  slug: string;
  sortOrder: number;
  published?: boolean | null;
  status: 'available' | 'partial' | 'coming_soon';
  tagline: string;
  shortSummary: string;
  accentHex?: string | null;
  productLogo?: { url?: string | null; supabaseUrl?: string | null; alt?: string | null } | null;
  productLogoFallbackUrl?: string | null;
  productLogoAlt?: string | null;
  packagingImage?: { url?: string | null; supabaseUrl?: string | null; alt?: string | null } | null;
  packagingFallbackUrl?: string | null;
  packagingAlt?: string | null;
  showcaseImage?: { url?: string | null; supabaseUrl?: string | null; alt?: string | null } | null;
  showcaseFallbackUrl?: string | null;
  showcaseAlt?: string | null;
  formats?: CmsGameFormat[] | null;
  highlights?: Array<{ title: string; description: string }> | null;
  gallery?: Array<{
    image?: { url?: string | null; supabaseUrl?: string | null; alt?: string | null } | null;
    fallbackUrl?: string | null;
    alt: string;
    caption?: string | null;
  }> | null;
  learningDomain?: Array<{ skill: string }> | null;
  typicalAgeRange?: string | null;
  playerCountLabel?: string | null;
  sessionDurationLabel?: string | null;
  targetAudiences?: string[] | null;
  answerCapsules?: Array<{ question: string; answer: string }> | null;
  noindex?: boolean | null;
  updatedAt?: string | null;
  sections?: Array<Record<string, unknown>> | null;
  meta?: {
    title?: string | null;
    description?: string | null;
    image?: { url?: string | null; supabaseUrl?: string | null; alt?: string | null } | number | string | null;
  } | null;
  ctaLabel: string;
  ctaHref: string;
}

const fetchGamesCached = unstable_cache(
  async (): Promise<CmsGameDoc[]> =>
    withDbRetry(async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: 'games',
        sort: 'sortOrder',
        limit: 50,
        depth: 2,
        where: { published: { equals: true } },
        overrideAccess: true
      });
      return res.docs as unknown as CmsGameDoc[];
    }),
  ['cms-games'],
  { tags: ['cms'], revalidate: 60 }
);

export const getPublishedGames = cache(async (): Promise<CmsGameDoc[]> => {
  if (!hasDatabase()) return [];
  try {
    return await fetchGamesCached();
  } catch (err) {
    console.error('[cms] getPublishedGames failed:', formatErr(err));
    return [];
  }
});

export const getGameBySlug = cache(async (slug: string, isPreview = false): Promise<CmsGameDoc | null> => {
  if (isPreview && hasDatabase()) {
    try {
      return await withDbRetry(async () => {
        const payload = await getPayload({ config });
        const res = await payload.find({
          collection: 'games',
          limit: 1,
          depth: 2,
          where: { slug: { equals: slug } },
          overrideAccess: true
        });
        return (res.docs[0] as unknown as CmsGameDoc) ?? null;
      });
    } catch {
      return null;
    }
  }
  const games = await getPublishedGames();
  return games.find(g => g.slug === slug) ?? null;
});

export const getRedirectForPath = async (pathname: string): Promise<{ to: string; status: 301 | 302 } | null> => {
  if (!hasDatabase()) return null;
  try {
    return await withDbRetry(async () => {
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
    });
  } catch {
    return null;
  }
};

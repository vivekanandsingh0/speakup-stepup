import type { Metadata } from 'next';
import { toEmbedVideoInfo } from './offers';
import type { CmsPageDoc, CmsSiteSettings } from './queries';

export function getBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL || 'https://speakupstepup.com';
  return url.replace(/\/+$/, '');
}

export function buildPageMetadata(
  page: CmsPageDoc | null,
  settings: CmsSiteSettings | null,
  pathSlug: string,
  isPreview = false
): Metadata {
  const baseUrl = getBaseUrl();
  const normalizedPath = pathSlug === 'home' || pathSlug === '/' ? '/' : `/${pathSlug.replace(/^\/+/, '')}`;
  const canonicalUrl = page?.canonicalOverride?.trim() || `${baseUrl}${normalizedPath}`;

  const title =
    page?.meta?.title?.trim() ||
    (page?.title ? `${page.title} | ${settings?.siteName || 'TRICKS'}` : settings?.defaultSeoTitle || 'TRICKS | Crafting Confident Communicators.');

  const description =
    page?.meta?.description?.trim() ||
    settings?.defaultSeoDescription ||
    'TRICKS builds game-based learning experiences for schools, colleges, teachers, and families — home of Speak Up Step Up and Whaaat!?.';

  const metaImageObj = typeof page?.meta?.image === 'object' ? page.meta.image : null;
  const metaImage =
    metaImageObj?.supabaseUrl || metaImageObj?.url || settings?.defaultOgImageUrl || '/assets/og-speakup-stepup.png';

  const absoluteOgImage = metaImage.startsWith('http') ? metaImage : `${baseUrl}${metaImage}`;
  const isStaging = process.env.IS_STAGING === 'true';
  const noindex = isStaging || isPreview || Boolean(page?.noindex);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl
    },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      title,
      description,
      siteName: settings?.siteName || 'TRICKS',
      images: [
        {
          url: absoluteOgImage,
          width: 1200,
          height: 630,
          alt: settings?.siteName || 'TRICKS'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absoluteOgImage]
    }
  };
}

export function buildOrganizationJsonLd(settings: CmsSiteSettings | null) {
  const baseUrl = getBaseUrl();
  const sameAs = [settings?.linkedinUrl, settings?.youtubeUrl].filter((u): u is string => Boolean(u && u.trim()));

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings?.siteName || 'TRICKS',
    url: baseUrl,
    logo: `${baseUrl}${settings?.logoUrl || '/assets/4b3301ff3fc577b5c966e9ecee22b291.png'}`,
    email: settings?.contactEmail || 'hello@speakupstepup.com',
    telephone: settings?.contactPhone || '+91 88600 50157',
    sameAs
  };
}

export function buildWebSiteJsonLd(settings: CmsSiteSettings | null) {
  const baseUrl = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings?.siteName || 'TRICKS',
    url: baseUrl
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const baseUrl = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path === '/' ? '/' : `/${item.path.replace(/^\/+/, '')}`}`
    }))
  };
}

export function buildVideoObjectJsonLd(
  blocks: Array<Record<string, unknown>> | null | undefined,
  settings: CmsSiteSettings | null
) {
  if (!blocks) return [];
  const baseUrl = getBaseUrl();
  const thumb = `${baseUrl}${settings?.defaultOgImageUrl || '/assets/og-speakup-stepup.png'}`;

  return blocks
    .filter(b => b.blockType === 'video' && b.videoUrl)
    .map(b => {
      const info = toEmbedVideoInfo(String(b.videoUrl || ''));
      if (!info) return null;
      return {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: String(b.heading || 'Speak Up Step Up Classroom Demo'),
        description: String(b.caption || settings?.defaultSeoDescription || 'Speak Up Step Up classroom demo video'),
        thumbnailUrl: thumb,
        embedUrl: info.kind === 'youtube' ? info.embedUrl : `${baseUrl}${info.src}`
      };
    })
    .filter(Boolean);
}

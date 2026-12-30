import type { Metadata } from 'next';
import { toEmbedVideoInfo } from './offers';
import type { CmsGameDoc, CmsPageDoc, CmsSiteSettings, FaqDoc, ResourceDoc } from './queries';

export function getBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL || 'https://speakupstepup.com';
  return url.replace(/\/+$/, '');
}

/**
 * Extracts clean plain text from Payload Lexical JSON or plain string
 * so FAQPage JSON-LD and /llms-full.txt never contain raw JSON objects.
 */
export function richTextToPlainText(node: unknown): string {
  if (!node) return '';
  if (typeof node === 'string') return node.trim();
  if (Array.isArray(node)) {
    return node.map(richTextToPlainText).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  }
  if (typeof node === 'object') {
    const obj = node as { text?: string; children?: unknown[]; root?: unknown };
    if (typeof obj.text === 'string') return obj.text;
    if (obj.root) return richTextToPlainText(obj.root);
    if (Array.isArray(obj.children)) {
      return obj.children.map(richTextToPlainText).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    }
  }
  return '';
}

function resolveDefaultOgUrl(settings: CmsSiteSettings | null, baseUrl: string): string {
  const settingsOg =
    settings?.defaultOgImageUpload?.supabaseUrl ||
    settings?.defaultOgImageUpload?.url ||
    settings?.defaultOgImageUrl ||
    '/assets/og-speakup-stepup.png';
  return settingsOg.startsWith('http') ? settingsOg : `${baseUrl}${settingsOg}`;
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
    (page?.title
      ? `${page.title} | ${settings?.siteName || 'TRICKS'}`
      : settings?.defaultSeoTitle || 'TRICKS | Classroom & Home Learning Games — Speak Up Step Up & Whaaat!?');

  const description =
    page?.meta?.description?.trim() ||
    settings?.defaultSeoDescription ||
    'TRICKS builds play-based classroom and home learning games—including Speak Up Step Up and Whaaat!?—turning passive lessons into active communication.';

  const metaImageObj = typeof page?.meta?.image === 'object' ? page.meta.image : null;
  const metaImage = metaImageObj?.supabaseUrl || metaImageObj?.url || resolveDefaultOgUrl(settings, baseUrl);
  const absoluteOgImage = metaImage.startsWith('http') ? metaImage : `${baseUrl}${metaImage}`;
  const isStaging = process.env.IS_STAGING === 'true';
  const noindex = isStaging || isPreview || Boolean(page?.noindex);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en-IN': canonicalUrl,
        'x-default': canonicalUrl
      }
    },
    robots: noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1
          }
        },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: canonicalUrl,
      title,
      description,
      siteName: settings?.siteName || 'TRICKS',
      images: [{ url: absoluteOgImage, width: 1200, height: 630, alt: settings?.siteName || 'TRICKS' }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absoluteOgImage]
    }
  };
}

export function buildGameMetadata(
  game: CmsGameDoc | null,
  settings: CmsSiteSettings | null,
  isPreview = false
): Metadata {
  if (!game) {
    return { title: `Game Not Found — ${settings?.siteName || 'TRICKS'}`, robots: { index: false, follow: false } };
  }
  const baseUrl = getBaseUrl();
  const canonicalUrl = `${baseUrl}/games/${game.slug}`;
  const title = game.meta?.title?.trim() || `${game.title}: ${game.tagline} | ${settings?.siteName || 'TRICKS'}`;
  const description = game.meta?.description?.trim() || game.shortSummary;
  const metaImageObj = typeof game.meta?.image === 'object' ? game.meta.image : null;
  const metaImage =
    metaImageObj?.supabaseUrl ||
    metaImageObj?.url ||
    game.packagingImage?.supabaseUrl ||
    game.packagingImage?.url ||
    game.packagingFallbackUrl ||
    game.showcaseImage?.supabaseUrl ||
    game.showcaseImage?.url ||
    game.showcaseFallbackUrl ||
    resolveDefaultOgUrl(settings, baseUrl);
  const absoluteOgImage = metaImage.startsWith('http') ? metaImage : `${baseUrl}${metaImage}`;
  const isStaging = process.env.IS_STAGING === 'true';
  const noindex = isStaging || isPreview || game.published === false || Boolean(game.noindex);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en-IN': canonicalUrl,
        'x-default': canonicalUrl
      }
    },
    robots: noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1
          }
        },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: canonicalUrl,
      title,
      description,
      siteName: settings?.siteName || 'TRICKS',
      images: [{ url: absoluteOgImage, width: 1200, height: 630, alt: game.title }]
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
  const dynamicSocials = (settings?.socialLinks || []).map(s => s.href).filter(Boolean);
  const sameAs = Array.from(
    new Set([settings?.linkedinUrl, settings?.youtubeUrl, ...dynamicSocials].filter((u): u is string => Boolean(u && u.trim())))
  );
  const resolvedLogo =
    settings?.logoUpload?.supabaseUrl ||
    settings?.logoUpload?.url ||
    settings?.logoUrl ||
    '/assets/4b3301ff3fc577b5c966e9ecee22b291.png';

  const areaServed = Array.from(
    new Set([
      'India',
      ...(settings?.regionsServed
        ? settings.regionsServed
            .replace(/^our team works in\s*/i, '')
            .replace(/\.$/, '')
            .split(/,|and/)
            .map(s => s.trim())
            .filter(Boolean)
        : [])
    ])
  ).map(name => ({ '@type': 'Place', name }));

  const locationParts = (settings?.locationText || 'Igatpuri, Nashik, Maharashtra')
    .split(',')
    .map(p => p.trim())
    .filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'EducationalOrganization'],
    '@id': `${baseUrl}/#organization`,
    name: settings?.siteName || 'TRICKS',
    alternateName: 'Tricks – Let’s Connect the Dots',
    description: settings?.tagline || 'Crafting Confident Communicators.',
    url: baseUrl,
    logo: resolvedLogo.startsWith('http') ? resolvedLogo : `${baseUrl}${resolvedLogo}`,
    email: settings?.contactEmail || 'hello@speakupstepup.com',
    telephone: settings?.contactPhone || '+91 88600 50157',
    founder: {
      '@type': 'Person',
      name: 'Ashish Khurana'
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: locationParts.slice(0, -1).join(', ') || 'Igatpuri, Nashik',
      addressRegion: locationParts[locationParts.length - 1] || 'Maharashtra',
      addressCountry: 'IN'
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: settings?.contactPhone || '+91 88600 50157',
      email: settings?.contactEmail || 'hello@speakupstepup.com',
      contactType: 'institutional enquiries',
      areaServed: 'IN',
      availableLanguage: ['English']
    },
    areaServed,
    knowsAbout: [
      'Play-Based Learning',
      'Classroom Speaking Games',
      'English Tenses & Communication',
      'Spontaneous Expression & Icebreaker Games',
      'NEP 2020 Toy-Based Pedagogy',
      'Experiential Education'
    ],
    sameAs
  };
}

export function buildWebSiteJsonLd(settings: CmsSiteSettings | null) {
  const baseUrl = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: settings?.siteName || 'TRICKS',
    url: baseUrl,
    publisher: { '@id': `${baseUrl}/#organization` }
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
  settings: CmsSiteSettings | null,
  fallbackTitle = 'TRICKS Classroom Demo Video'
) {
  if (!blocks) return [];
  const baseUrl = getBaseUrl();
  const thumb = resolveDefaultOgUrl(settings, baseUrl);

  return blocks
    .filter(b => b.blockType === 'video' && b.videoUrl)
    .map(b => {
      const info = toEmbedVideoInfo(String(b.videoUrl || ''));
      if (!info) return null;
      return {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: String(b.heading || fallbackTitle),
        description: String(b.caption || settings?.defaultSeoDescription || fallbackTitle),
        thumbnailUrl: thumb,
        embedUrl: info.kind === 'youtube' ? info.embedUrl : `${baseUrl}${info.src}`,
        ...(b.transcript ? { transcript: String(b.transcript) } : {})
      };
    })
    .filter(Boolean);
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: unknown }>) {
  const valid = faqs
    .map(f => ({
      question: String(f.question || '').trim(),
      answer: richTextToPlainText(f.answer)
    }))
    .filter(f => f.question && f.answer);

  if (valid.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: valid.map(f => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer
      }
    }))
  };
}

export function buildHowToJsonLd(blocks: Array<Record<string, unknown>> | null | undefined) {
  if (!blocks) return null;
  const block = blocks.find(b => b.blockType === 'howTurnWorks' && Array.isArray(b.steps) && b.steps.length > 0);
  if (!block) return null;
  const steps = block.steps as Array<{ title: string; description: string }>;
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: String(block.heading || 'How a turn works'),
    description: String(block.subtitle || ''),
    step: steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.title,
      text: s.description
    }))
  };
}

export function buildGamesCatalogJsonLd(games: CmsGameDoc[], settings: CmsSiteSettings | null) {
  const baseUrl = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Our Games — ${settings?.siteName || 'TRICKS'}`,
    url: `${baseUrl}/games`,
    isPartOf: { '@id': `${baseUrl}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: games.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${baseUrl}/games/${g.slug}`,
        name: g.title
      }))
    }
  };
}

export function buildSearchVerificationMetadata(settings: CmsSiteSettings | null): Metadata['verification'] {
  const google =
    settings?.googleSiteVerification?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
    undefined;
  const bing =
    settings?.bingSiteVerification?.trim() ||
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() ||
    undefined;

  if (!google && !bing) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(bing ? { other: { 'msvalidate.01': bing } } : {})
  };
}

export function buildAccordionFaqJsonLd(blocks: Array<Record<string, unknown>> | null | undefined) {
  if (!blocks) return null;
  const qaItems: Array<{ question: string; answer: string }> = [];
  for (const b of blocks) {
    if (b.blockType !== 'accordion' || !Array.isArray(b.items)) continue;
    for (const item of b.items as Array<{ title?: string; body?: string }>) {
      const q = String(item.title || '').trim();
      const a = String(item.body || '').trim();
      if (q && a && (q.endsWith('?') || String(b.heading || '').toLowerCase().includes('question') || String(b.heading || '').toLowerCase().includes('faq'))) {
        qaItems.push({ question: q, answer: a });
      }
    }
  }
  return buildFaqJsonLd(qaItems);
}

export function buildGameEntityGraph(
  game: CmsGameDoc,
  settings: CmsSiteSettings | null,
  options: {
    faqs?: FaqDoc[];
    resources?: ResourceDoc[];
    blocks?: Array<Record<string, unknown>> | null;
  } = {}
) {
  const baseUrl = getBaseUrl();
  const gameUrl = `${baseUrl}/games/${game.slug}`;
  const rawImages = [
    game.packagingImage?.supabaseUrl || game.packagingImage?.url || game.packagingFallbackUrl,
    game.showcaseImage?.supabaseUrl || game.showcaseImage?.url || game.showcaseFallbackUrl,
    game.productLogo?.supabaseUrl || game.productLogo?.url || game.productLogoFallbackUrl,
    ...(game.gallery || []).map(g => g.image?.supabaseUrl || g.image?.url || g.fallbackUrl)
  ].filter((x): x is string => Boolean(x && x.trim()));

  const absImages = Array.from(new Set(rawImages.map(src => (src.startsWith('http') ? src : `${baseUrl}${src}`))));

  const productLearningEntity = {
    '@context': 'https://schema.org',
    '@type': ['Product', 'LearningResource', 'Game'],
    '@id': `${gameUrl}/#game`,
    name: game.title,
    url: gameUrl,
    description: game.shortSummary,
    slogan: game.tagline,
    brand: { '@id': `${baseUrl}/#organization` },
    publisher: { '@id': `${baseUrl}/#organization` },
    learningResourceType: 'Educational Learning Game',
    interactivityType: 'active',
    ...(absImages.length > 0 ? { image: absImages } : {}),
    ...(game.learningDomain?.length ? { teaches: game.learningDomain.map(d => d.skill) } : {}),
    ...(game.typicalAgeRange ? { typicalAgeRange: game.typicalAgeRange } : {}),
    ...(game.playerCountLabel ? { numberOfPlayers: game.playerCountLabel } : {}),
    ...(game.targetAudiences?.length
      ? {
          audience: game.targetAudiences.map(a => ({
            '@type': 'EducationalAudience',
            educationalRole: a
          }))
        }
      : {})
  };

  const capsuleFaqs = (game.answerCapsules || []).map(c => ({ question: c.question, answer: c.answer }));
  const linkedFaqs = (options.faqs || []).map(f => ({ question: f.question, answer: f.answer }));
  const faqSchema = buildFaqJsonLd([...capsuleFaqs, ...linkedFaqs]);
  const howToSchema = buildHowToJsonLd(options.blocks);
  const videoSchemas = buildVideoObjectJsonLd(options.blocks, settings, `${game.title} Demo`);

  const docSchemas = (options.resources || []).map(r => {
    const rawHref = r.file?.supabaseUrl || r.file?.url || r.fallbackUrl || '';
    const absUrl = rawHref.startsWith('http') ? rawHref : `${baseUrl}${rawHref}`;
    return {
      '@context': 'https://schema.org',
      '@type': 'DigitalDocument',
      name: r.title,
      description: r.description,
      url: absUrl,
      encodingFormat: r.resourceType === 'video' ? 'video/mp4' : 'application/pdf',
      isPartOf: { '@id': `${gameUrl}/#game` }
    };
  });

  return [
    productLearningEntity,
    ...(faqSchema ? [faqSchema] : []),
    ...(howToSchema ? [howToSchema] : []),
    ...videoSchemas,
    ...docSchemas
  ];
}

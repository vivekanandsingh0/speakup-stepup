import { ArrowRight, Globe, Layers, Package, Play, Upload } from 'lucide-react';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import React from 'react';
import { BlockRenderer } from '@/components/BlockRenderer';
import { DualConversionExperience } from '@/components/experiences/DualConversionExperience';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import { isAuthorizedPreview } from '@/lib/cms/preview';
import type { CmsGameDoc } from '@/lib/cms/queries';
import {
  getFaqs,
  getGameBySlug,
  getPageBySlug,
  getPublishedGames,
  getResources,
  getSiteSettings,
  getTestimonials
} from '@/lib/cms/queries';
import {
  buildBreadcrumbJsonLd,
  buildGameMetadata,
  buildPageMetadata,
  buildVideoObjectJsonLd
} from '@/lib/cms/seo';
import { safeJsonLd, sanitizeHref } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

type GamePageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

const FALLBACK_WHAAAT: CmsGameDoc = {
  id: 'whaaat',
  title: 'Whaaat!?',
  slug: 'whaaat',
  sortOrder: 2,
  published: true,
  status: 'available',
  tagline: 'Fast, Expressive Play Built for Spontaneous Discovery',
  shortSummary:
    'Whaaat!? stands as an independent learning experience inside the TRICKS ecosystem—available free online for open access and as physical cards for institutional classrooms and families.',
  accentHex: '#E98B4A',
  formats: [
    {
      formatType: 'online',
      availabilityLabel: 'Online — Free',
      description: 'Open online access designed for effortless individual play and warmups.',
      actionLabel: 'Request Online Access Info',
      actionHref: '/contact'
    },
    {
      formatType: 'physical',
      availabilityLabel: 'Physical Cards — B2B & B2C',
      description: 'Tactile card packs tailored for schools, training workshops, and families at home.',
      actionLabel: 'Enquire for B2B / B2C Cards',
      actionHref: '/book-a-demo'
    }
  ],
  highlights: [
    { title: 'Spontaneous Expression', description: 'Prompts lively reactions without rigid rote memorization.' },
    { title: 'Free Online Entry', description: 'Accessible directly to individual learners and families exploring TRICKS.' },
    { title: 'B2B & B2C Physical Cards', description: 'Adaptable tabletop card deck for school workshops or living-room tables.' }
  ],
  ctaLabel: 'Enquire About Whaaat!?',
  ctaHref: '/book-a-demo'
};

function FormatBadgeIcon({ type }: { type: string }) {
  if (type === 'online') return <Globe size={18} strokeWidth={2} aria-hidden="true" />;
  if (type === 'hybrid') return <Layers size={18} strokeWidth={2} aria-hidden="true" />;
  return <Package size={18} strokeWidth={2} aria-hidden="true" />;
}

export async function generateMetadata({ params, searchParams }: GamePageProps): Promise<Metadata> {
  const [{ slug }, sp, reqHeaders] = await Promise.all([params, searchParams, headers()]);
  const pathSlug = `games/${slug}`;
  const isPreview = await isAuthorizedPreview(sp?.preview, pathSlug, reqHeaders);
  const [page, game, settings] = await Promise.all([
    getPageBySlug(pathSlug, isPreview),
    getGameBySlug(slug, isPreview),
    getSiteSettings()
  ]);

  if (page) return buildPageMetadata(page, settings, pathSlug, isPreview);

  const resolved = game || (slug === 'whaaat' ? FALLBACK_WHAAAT : null);
  return buildGameMetadata(resolved, settings, isPreview);
}

export default async function GameDetailPage({ params, searchParams }: GamePageProps) {
  const [{ slug }, sp, reqHeaders] = await Promise.all([params, searchParams, headers()]);
  const pathSlug = `games/${slug}`;
  const isPreview = await isAuthorizedPreview(sp?.preview, pathSlug, reqHeaders);

  const [game, cmsPage, games, faqs, testimonials, resources, settings] = await Promise.all([
    getGameBySlug(slug, isPreview),
    getPageBySlug(pathSlug, isPreview),
    getPublishedGames(),
    getFaqs(pathSlug),
    getTestimonials(),
    getResources(),
    getSiteSettings()
  ]);

  const resolvedGame = game || (slug === 'whaaat' ? FALLBACK_WHAAAT : null);
  if (!resolvedGame && !cmsPage) {
    notFound();
  }

  const displayTitle = resolvedGame?.title || cmsPage?.title || 'TRICKS Game';
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Our Games', path: '/games' },
    { name: displayTitle, path: `/games/${slug}` }
  ];

  const videoSchemas = cmsPage ? buildVideoObjectJsonLd(cmsPage.blocks, settings) : [];
  const schemas = [buildBreadcrumbJsonLd(breadcrumbs), ...videoSchemas];

  const logoSrc =
    resolvedGame?.productLogo?.supabaseUrl ||
    resolvedGame?.productLogo?.url ||
    resolvedGame?.productLogoFallbackUrl ||
    (slug === 'speak-up-step-up' ? BRAND_ASSETS.speakUpLogo : '');
  const packSrc =
    resolvedGame?.packagingImage?.supabaseUrl ||
    resolvedGame?.packagingImage?.url ||
    resolvedGame?.packagingFallbackUrl ||
    (slug === 'speak-up-step-up' ? BRAND_ASSETS.speakUpBox : '');

  return (
    <>
      {isPreview && (
        <div role="status" className="preview-banner">
          Draft Preview Mode (noindex) — viewing unpublished CMS changes.{' '}
          <Link href={`/games/${slug}`}>Exit preview</Link>
        </div>
      )}

      <nav aria-label="Breadcrumb" className="container breadcrumbs">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <span aria-hidden="true">/</span>{' '}
            <Link href="/games">Our Games</Link>
          </li>
          <li>
            <span aria-hidden="true">/</span>{' '}
            <span aria-current="page">{displayTitle}</span>
          </li>
        </ol>
      </nav>

      {/* If dedicated CMS page blocks exist (e.g. Speak Up Step Up full 10-section page), render them cleanly */}
      {cmsPage?.blocks?.length ? (
        <>
          <BlockRenderer
            blocks={cmsPage.blocks}
            faqs={faqs}
            testimonials={testimonials}
            resources={resources}
            games={games}
            settings={settings}
          />
          {resolvedGame?.formats?.length ? (
            <section className="tricks-section" style={{ background: '#FFFFFF', borderTop: '1px solid rgba(20,35,64,0.08)' }}>
              <div className="container">
                <span className="tricks-kicker">Available Editions</span>
                <h2 className="tricks-h2" style={{ marginBottom: '12px' }}>
                  {resolvedGame.title} Formats &amp; Roadmap
                </h2>
                <div className="tricks-format-matrix">
                  {resolvedGame.formats.map((fmt, i) => (
                    <div key={`${fmt.formatType}-${i}`} className="tricks-format-card">
                      <span className="tricks-spread-index" style={{ alignSelf: 'flex-start' }}>
                        <FormatBadgeIcon type={fmt.formatType} />
                      </span>
                      <h3 style={{ fontSize: '20px' }}>{fmt.availabilityLabel}</h3>
                      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{fmt.description}</p>
                      {fmt.actionLabel && fmt.actionHref ? (
                        fmt.actionHref.endsWith('.html') ? (
                          <a href={sanitizeHref(fmt.actionHref, '/game.html')} className="tricks-inline-link">
                            <Play size={14} fill="currentColor" aria-hidden="true" />
                            <span>{fmt.actionLabel}</span>
                          </a>
                        ) : (
                          <Link href={sanitizeHref(fmt.actionHref, '/book-a-demo')} className="tricks-inline-link">
                            <span>{fmt.actionLabel}</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        )
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : null}
        </>
      ) : (
        /* Dynamic Product Page for Whaaat!? or any new future game managed in CMS */
        <>
          <section className="tricks-page-hero">
            <div className="container tricks-nep-grid">
              <div>
                {logoSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoSrc}
                    alt={resolvedGame?.productLogoAlt || displayTitle}
                    width={220}
                    height={74}
                    style={{ height: '54px', width: 'auto', marginBottom: '16px', objectFit: 'contain' }}
                  />
                ) : null}
                <span className="tricks-kicker">TRICKS Original Game</span>
                <h1 className="tricks-hero-h1" style={{ maxWidth: 'none', marginBottom: '16px' }}>
                  {displayTitle}
                </h1>
                <p style={{ fontSize: '20px', fontWeight: 700, color: 'var(--brand-orange)', margin: '0 0 12px' }}>
                  {resolvedGame?.tagline}
                </p>
                <p className="tricks-lead-compact" style={{ marginBottom: '24px' }}>
                  {resolvedGame?.shortSummary}
                </p>
                <div className="tricks-hero-actions">
                  <Link href={sanitizeHref(resolvedGame?.ctaHref || '/book-a-demo', '/book-a-demo')} className="tricks-btn tricks-btn-primary">
                    <span>{resolvedGame?.ctaLabel || 'Book a Demo / Enquire'}</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <Link href="/games" className="tricks-btn tricks-btn-secondary">
                    <span>Explore All Games</span>
                  </Link>
                </div>
              </div>

              <div>
                {packSrc ? (
                  <div className="tricks-formats-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={packSrc}
                      alt={resolvedGame?.packagingAlt || `${displayTitle} packaging`}
                      width={1000}
                      height={780}
                      style={{ maxHeight: '340px', width: 'auto', objectFit: 'contain' }}
                    />
                  </div>
                ) : (
                  <div className="tricks-asset-slot" aria-label={`${displayTitle} official asset upload slot`}>
                    <div className="tricks-asset-slot-inner">
                      <Upload size={26} strokeWidth={1.8} aria-hidden="true" />
                      <span className="tricks-slot-title">{displayTitle} — Official Media &amp; Cards Slot</span>
                      <span className="tricks-slot-note">
                        Original product logo, card artwork, packaging, and live gameplay screenshots upload directly in CMS Admin (
                        <code>/admin/collections/games</code>). Zero fabricated artwork shown here.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {resolvedGame?.formats?.length ? (
            <section className="tricks-section" style={{ background: '#FFFFFF' }}>
              <div className="container">
                <span className="tricks-kicker">Formats &amp; Availability</span>
                <h2 className="tricks-h2">How to Experience {displayTitle}</h2>
                <div className="tricks-format-matrix">
                  {resolvedGame.formats.map((fmt, i) => (
                    <div key={`${fmt.formatType}-${i}`} className="tricks-format-card">
                      <FormatBadgeIcon type={fmt.formatType} />
                      <h3 style={{ fontSize: '20px' }}>{fmt.availabilityLabel}</h3>
                      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{fmt.description}</p>
                      {fmt.actionLabel && fmt.actionHref ? (
                        <Link href={sanitizeHref(fmt.actionHref, '/book-a-demo')} className="tricks-inline-link">
                          <span>{fmt.actionLabel}</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {resolvedGame?.highlights?.length ? (
            <section className="tricks-section" style={{ background: 'var(--background-primary)' }}>
              <div className="container">
                <span className="tricks-kicker">Gameplay Highlights</span>
                <h2 className="tricks-h2" style={{ marginBottom: '24px' }}>
                  Why Learners Love {displayTitle}
                </h2>
                <div className="tricks-stakeholders-grid">
                  {resolvedGame.highlights.map((h, i) => (
                    <div key={`${h.title}-${i}`} className="tricks-stakeholder-panel">
                      <span className="tricks-stakeholder-tag">0{i + 1}</span>
                      <h3 className="tricks-stakeholder-headline">{h.title}</h3>
                      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{h.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {resolvedGame?.gallery?.length ? (
            <section className="tricks-section" style={{ background: '#FFFFFF' }}>
              <div className="container">
                <span className="tricks-kicker">Product Gallery</span>
                <h2 className="tricks-h2" style={{ marginBottom: 24 }}>
                  Inside {displayTitle}
                </h2>
                <div className="tricks-u-grid cols-3">
                  {resolvedGame.gallery.map((item, i) => {
                    const src = item.image?.supabaseUrl || item.image?.url || item.fallbackUrl || '';
                    if (!src) return null;
                    return (
                      <figure key={`${src}-${i}`} className="tricks-u-figure">
                        <div className="tricks-u-figure-frame">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt={item.alt || displayTitle} width={900} height={620} loading="lazy" />
                        </div>
                        {item.caption ? <figcaption className="tricks-u-caption">{item.caption}</figcaption> : null}
                      </figure>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : null}

          {resolvedGame?.sections?.length ? (
            <BlockRenderer
              blocks={resolvedGame.sections}
              faqs={faqs}
              testimonials={testimonials}
              resources={resources}
              games={games}
              settings={settings}
              sourcePath={`/games/${slug}`}
            />
          ) : null}

          <DualConversionExperience block={{}} />
        </>
      )}

      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      ))}
    </>
  );
}

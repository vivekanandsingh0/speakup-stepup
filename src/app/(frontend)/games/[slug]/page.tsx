import { ArrowRight, Globe, Layers, Package, Play, Upload } from 'lucide-react';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import React from 'react';
import { BlockRenderer } from '@/components/BlockRenderer';
import { DualConversionExperience } from '@/components/experiences/DualConversionExperience';
import { ResourceDownloadLink } from '@/components/ResourceDownloadLink';
import { RichTextRenderer } from '@/components/RichTextRenderer';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import { isAuthorizedPreview } from '@/lib/cms/preview';
import type { CmsGameDoc } from '@/lib/cms/queries';
import {
  getFaqs,
  getFaqsForGame,
  getGameBySlug,
  getPageBySlug,
  getPublishedGames,
  getResources,
  getResourcesForGame,
  getSiteSettings,
  getTestimonials,
  getTestimonialsForGame
} from '@/lib/cms/queries';
import {
  buildBreadcrumbJsonLd,
  buildGameEntityGraph,
  buildGameMetadata,
  buildPageMetadata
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
  tagline: 'Spontaneous Expression & Classroom Icebreaker Card Game',
  shortSummary:
    'A quick-thinking TRICKS game built for spontaneous expression, classroom icebreakers, and lively group play—free online and in physical cards (B2B & B2C).',
  accentHex: '#E98B4A',
  learningDomain: [
    { skill: 'Spontaneous Expression' },
    { skill: 'Quick Thinking & Ideation' },
    { skill: 'Classroom Icebreakers & Warm-Ups' }
  ],
  typicalAgeRange: '8+',
  playerCountLabel: 'Small groups, classroom tables & families',
  sessionDurationLabel: '15-30 minutes (or 5-min warm-up)',
  targetAudiences: ['Schools', 'Colleges & Universities', 'Coaching Institutes', 'Teachers', 'Families', 'Individuals'],
  formats: [
    {
      formatType: 'online',
      availabilityLabel: 'Online — Free',
      description: 'Open online access designed for spontaneous expression and fast group warm-ups.',
      actionLabel: 'Request Online Access Info',
      actionHref: '/contact'
    },
    {
      formatType: 'physical',
      availabilityLabel: 'Physical Cards — B2B & B2C',
      description: 'Tactile card packs tailored for schools, classroom icebreakers, and families at home.',
      actionLabel: 'Enquire for B2B / B2C Cards',
      actionHref: '/book-a-demo'
    }
  ],
  highlights: [
    { title: 'Spontaneous Expression', description: 'Prompts fast reactions without rigid rote memorization.' },
    { title: 'Classroom Icebreaker & Warm-Up', description: 'Energizes 5-10 minute school/college warm-ups or group play.' },
    { title: 'B2B & B2C Physical Cards', description: 'Adaptable tabletop card deck alongside free online access.' }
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

  const [game, cmsPage, games, allFaqs, allTestimonials, allResources, settings] = await Promise.all([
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

  const [gameFaqs, gameResources, gameTestimonials] = resolvedGame
    ? await Promise.all([
        getFaqsForGame(resolvedGame.id, resolvedGame.slug),
        getResourcesForGame(resolvedGame.id, resolvedGame.slug),
        getTestimonialsForGame(resolvedGame.id, resolvedGame.slug)
      ])
    : [[], [], []];

  const displayTitle = resolvedGame?.title || cmsPage?.title || 'TRICKS Game';
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Our Games', path: '/games' },
    { name: displayTitle, path: `/games/${slug}` }
  ];

  const activeBlocks = cmsPage?.blocks || resolvedGame?.sections || [];
  const gameSchemas = resolvedGame
    ? buildGameEntityGraph(resolvedGame, settings, {
        faqs: gameFaqs,
        resources: gameResources,
        blocks: activeBlocks
      })
    : [];

  const schemas = [buildBreadcrumbJsonLd(breadcrumbs), ...gameSchemas];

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

  const siblingGames = games.filter(g => g.slug !== slug);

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

      {/* Rich CMS Page Sections (when present as dedicated Page doc) OR automatic universal Game template */}
      {cmsPage?.blocks?.length ? (
        <>
          <BlockRenderer
            blocks={cmsPage.blocks}
            faqs={gameFaqs.length ? gameFaqs : allFaqs}
            testimonials={gameTestimonials.length ? gameTestimonials : allTestimonials}
            resources={gameResources.length ? gameResources : allResources}
            games={games}
            settings={settings}
            sourcePath={`/games/${slug}`}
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

                {(resolvedGame?.typicalAgeRange || resolvedGame?.playerCountLabel || resolvedGame?.sessionDurationLabel) ? (
                  <dl className="pill-wrap" style={{ marginBottom: '22px' }}>
                    {resolvedGame.typicalAgeRange ? (
                      <div className="situation-pill">
                        <dt style={{ display: 'inline', fontWeight: 700 }}>Age: </dt>
                        <dd style={{ display: 'inline', margin: 0 }}>{resolvedGame.typicalAgeRange}</dd>
                      </div>
                    ) : null}
                    {resolvedGame.playerCountLabel ? (
                      <div className="situation-pill">
                        <dt style={{ display: 'inline', fontWeight: 700 }}>Players: </dt>
                        <dd style={{ display: 'inline', margin: 0 }}>{resolvedGame.playerCountLabel}</dd>
                      </div>
                    ) : null}
                    {resolvedGame.sessionDurationLabel ? (
                      <div className="situation-pill">
                        <dt style={{ display: 'inline', fontWeight: 700 }}>Duration: </dt>
                        <dd style={{ display: 'inline', margin: 0 }}>{resolvedGame.sessionDurationLabel}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}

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
              faqs={gameFaqs.length ? gameFaqs : allFaqs}
              testimonials={gameTestimonials.length ? gameTestimonials : allTestimonials}
              resources={gameResources.length ? gameResources : allResources}
              games={games}
              settings={settings}
              sourcePath={`/games/${slug}`}
            />
          ) : null}
        </>
      )}

      {/* Auto-Rendered AIO Key Facts & Game-Linked Resources / FAQs / Sibling Links (Zero Manual Page Wiring Needed) */}
      {resolvedGame?.answerCapsules?.length || gameFaqs.length ? (
        <section className="tricks-section" style={{ background: 'var(--background-primary)' }}>
          <div className="container" style={{ maxWidth: 920 }}>
            <span className="tricks-kicker">Quick Facts &amp; Questions</span>
            <h2 className="tricks-h2" style={{ marginBottom: 22 }}>
              Everything to Know About {displayTitle}
            </h2>
            <div className="faq-list">
              {(resolvedGame?.answerCapsules || []).map((c, idx) => (
                <details key={`cap-${idx}`} className="faq-item" open={idx === 0}>
                  <summary>{c.question}</summary>
                  <div className="faq-answer">
                    <p>{c.answer}</p>
                  </div>
                </details>
              ))}
              {gameFaqs.map(faq => (
                <details key={`faq-${faq.id}`} className="faq-item">
                  <summary>{faq.question}</summary>
                  <div className="faq-answer">
                    <RichTextRenderer content={faq.answer} />
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {gameResources.length ? (
        <section className="tricks-section" style={{ background: '#FFFFFF' }}>
          <div className="container">
            <span className="tricks-kicker">Official Guides &amp; Rules</span>
            <h2 className="tricks-h2" style={{ marginBottom: 20 }}>
              {displayTitle} Downloads
            </h2>
            <div className="cards-grid">
              {gameResources.map(res => {
                const fileHref = sanitizeHref(res.file?.supabaseUrl || res.file?.url || res.fallbackUrl, '#');
                const dlName = res.downloadFilename || res.file?.filename || 'guide.pdf';
                return (
                  <div key={res.id} className="card-box">
                    <span className="eyebrow">{res.resourceType.toUpperCase()}</span>
                    <h3 className="h4">{res.title}</h3>
                    <p className="muted-p">{res.description}</p>
                    <ResourceDownloadLink href={fileHref} downloadName={dlName} className="btn-primary">
                      Download PDF
                    </ResourceDownloadLink>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {gameTestimonials.length ? (
        <section className="tricks-section" style={{ background: 'var(--background-primary)' }}>
          <div className="container">
            <span className="tricks-kicker">Educator Feedback</span>
            <h2 className="tricks-h2" style={{ marginBottom: 20 }}>
              From Classrooms Using {displayTitle}
            </h2>
            <div className="cards-grid">
              {gameTestimonials.map(t => (
                <blockquote key={t.id} className="card-box testimonial-card" style={{ margin: 0 }}>
                  <p className="body-p">“{t.quote}”</p>
                  <footer className="muted-p" style={{ marginTop: 12 }}>
                    <strong>{t.name}</strong> · {t.role}, {t.institution}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {siblingGames.length ? (
        <section className="tricks-section" style={{ background: '#FFFFFF', borderTop: '1px solid rgba(20,35,64,0.08)' }}>
          <div className="container">
            <span className="tricks-kicker">Explore More From TRICKS</span>
            <h2 className="tricks-h2" style={{ marginBottom: 20 }}>
              Other Learning Games in Our Ecosystem
            </h2>
            <div className="tricks-stakeholders-grid">
              {siblingGames.map(other => (
                <div key={other.slug} className="tricks-stakeholder-panel">
                  <div>
                    <span className="tricks-stakeholder-tag">{other.tagline}</span>
                    <h3 className="tricks-stakeholder-headline" style={{ marginTop: 12 }}>
                      {other.title}
                    </h3>
                    <p style={{ margin: '8px 0 0', color: 'var(--text-secondary)', fontSize: 15 }}>
                      {other.shortSummary}
                    </p>
                  </div>
                  <Link href={`/games/${other.slug}`} className="tricks-inline-link">
                    <span>Explore {other.title}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <DualConversionExperience block={{}} />

      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      ))}
    </>
  );
}

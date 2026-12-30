import { ArrowRight, CheckCircle2, Globe, Layers, Package, Play, Sparkles, Upload } from 'lucide-react';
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
  tagline: 'Wild ideas. Funny reasons. One tough judge.',
  shortSummary:
    'An NCERT-sourced Noun + Adjective persuasion card game (Ages 7+, 3–10+ players, 15–20 mins) built for wild pitches, classroom teams, and family play.',
  accentHex: '#E98B4A',
  productLogoFallbackUrl: BRAND_ASSETS.whaaatLogo,
  productLogoAlt: 'Whaaat!? official comic game logo',
  packagingFallbackUrl: BRAND_ASSETS.whaaatPackaging,
  packagingAlt: 'Whaaat!? card game box featuring The Red Hint Deck (Nouns) and The Green Fundoo Match Deck (Adjectives)',
  showcaseFallbackUrl: BRAND_ASSETS.whaaatClassroomRound,
  showcaseAlt: 'Classroom round of Whaaat!? with Teacher as Judge and student pitching an adjective link',
  learningDomain: [
    { skill: '100% NCERT-Sourced Vocabulary' },
    { skill: 'Spontaneous Persuasion & Reasoning' },
    { skill: 'Nouns & Adjectives in Sentences' },
    { skill: 'Classroom Icebreakers & Team Play' }
  ],
  typicalAgeRange: '7+',
  playerCountLabel: '3-10+ players (or 4-6 classroom teams)',
  sessionDurationLabel: '15-20 minutes',
  targetAudiences: ['Schools', 'Colleges & Universities', 'Coaching Institutes', 'Teachers', 'Families', 'Individuals'],
  formats: [
    {
      formatType: 'online',
      availabilityLabel: 'Online — Free',
      description: 'Open online access designed for spontaneous persuasion pitches and fast warm-ups.',
      actionLabel: 'Request Online Access Info',
      actionHref: '/contact'
    },
    {
      formatType: 'physical',
      availabilityLabel: 'Physical Cards — B2B & B2C',
      description: 'Complete Red Hint Deck (Nouns) & Green Fundoo Match Deck (Adjectives) for schools and families.',
      actionLabel: 'Enquire for B2B / B2C Cards',
      actionHref: '/book-a-demo'
    }
  ],
  highlights: [
    { title: '100% NCERT-Sourced Vocabulary', description: 'Red Hint Cards draw familiar people, places, and things straight from NCERT books.' },
    { title: '4-Step Pitch & Judge Loop', description: 'FLIP a Red Noun, pick 1 of 5 secret Green Adjectives, and pitch for 15–20 seconds.' },
    { title: 'First to 5 Wins Master Persuader', description: 'Supports 4–6 classroom teams (30s huddle) and Bonus Grammar Challenge tie-breakers.' }
  ],
  gallery: [
    {
      fallbackUrl: BRAND_ASSETS.whaaatCardsPair,
      alt: 'Red Hint Card A Banyan Tree paired with Green Fundoo Match Card Sneaky',
      caption: 'Combine a Red Hint Card (Noun) with a secret Green Fundoo Match Card (Adjective) to craft a 15–20 second persuasion pitch.'
    },
    {
      fallbackUrl: BRAND_ASSETS.whaaatClassroomRound,
      alt: 'Indian school teacher acting as Judge while student pitches a green card link in front of classmates',
      caption: 'The Teacher starts as Judge (or rotate judges at home) and shouts “WHAAAT!?” to crown the funniest, smartest link.'
    },
    {
      fallbackUrl: BRAND_ASSETS.whaaatPackaging,
      alt: 'Whaaat!? tabletop card box with Red Hint Deck and Green Fundoo Match Deck',
      caption: '100% NCERT-sourced Nouns paired with imaginative Adjectives for Ages 7+ and groups of 3–10+.'
    }
  ],
  answerCapsules: [
    {
      question: 'What decks are inside the Whaaat!? card game?',
      answer:
        'Whaaat!? includes two decks built around 100% NCERT-sourced vocabulary: The Red Hint Deck (Nouns covering people, places, and things from NCERT books) and The Green Fundoo Match Deck (Adjectives that spark creative explanations).'
    },
    {
      question: 'How do you play one round of Whaaat!??',
      answer:
        'Deal 5 secret Green Fundoo Match cards per player or team. The Judge flips a Red Hint Card (e.g., “A Banyan Tree”), players pick 1 Green Adjective (e.g., “Sneaky”) and take 15–20 seconds to pitch why it fits, and the Judge awards the Red Card to the best pitch before everyone draws back to 5.'
    },
    {
      question: 'How do players win Whaaat!? and become Master Persuader?',
      answer:
        'The first player or classroom team to persuade the Judge and collect 5 Red Hint Cards wins the game and earns the classroom crown of Master Persuader.'
    }
  ],
  sections: [
    {
      blockType: 'statsStrip',
      stats: [
        { value: '100%', label: 'NCERT-sourced vocabulary (Nouns & Adjectives)' },
        { value: 'Ages 7+', label: 'Accessible across schools, colleges & families' },
        { value: '3–10+', label: 'Players individually or in 4–6 classroom teams' },
        { value: '15–20', label: 'Minutes per full match (first to 5 cards)' },
        { value: '5 cards', label: 'Dealt face-down to every player or team' }
      ]
    },
    {
      blockType: 'howTurnWorks',
      heading: 'How a round works',
      subtitle: 'Each round takes under two minutes around one tough Judge—zero textbook prep required.',
      diagramImageUrl: BRAND_ASSETS.whaaatClassroomRound,
      diagramImageAlt: 'Teacher acting as Judge with Red Hint Card while a student pitches a Green Fundoo Match link',
      steps: [
        {
          title: '1. FLIP! Reveal The Hint',
          description: 'The Judge flips over the top card of The Red Hint Deck and reads the NCERT Noun aloud—for example: “A Banyan Tree”.'
        },
        {
          title: '2. HMMM... Pick a Fundoo Match',
          description: 'Look at your 5 secret Green Adjective cards and choose 1 Green Fundoo Match card—e.g. “Sneaky”.'
        },
        {
          title: '3. BAM! Pitch Your Reason!',
          description: 'Take 15–20 seconds to convince the Judge: “A Banyan Tree is sneaky because its roots drop down quietly and secretly grow into a whole forest!”'
        },
        {
          title: '4. WHAAAT!? Judge & Reload!',
          description: 'The Judge shouts “WHAAAT!?” and awards the Red Hint Card to the best pitch. Everyone draws 1 new Green card back to 5!'
        }
      ]
    },
    {
      blockType: 'scoringTable',
      heading: 'How you win & classroom pro-tips',
      rows: [
        { criterion: 'First player or team to collect 5 Red Hint Cards — Crowned Master Persuader', points: 5 },
        { criterion: 'Player pitch window (per round after flipping the Red Hint Card)', points: 20 },
        { criterion: 'Big Class Team Huddle (split into 4–6 teams, whisper & choose 1 speaker)', points: 30 },
        { criterion: 'Tie-breaker Bonus Grammar Challenge (full Noun + Adjective sentence)', points: 1 }
      ],
      calloutTitle: 'Bonus Grammar Challenge (Playbook Pro-Tip)',
      calloutBody:
        'Need a tie-breaker or a classroom grammar focus? Award a bonus point if a player uses both the Red Noun and Green Adjective in one complete, grammatically sound sentence.'
    }
  ],
  ctaLabel: 'Book a Demo / Enquire',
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
  const showcaseSrc =
    resolvedGame?.showcaseImage?.supabaseUrl ||
    resolvedGame?.showcaseImage?.url ||
    resolvedGame?.showcaseFallbackUrl ||
    (slug === 'speak-up-step-up' ? BRAND_ASSETS.speakUpJourney : '');

  const rawSections = Array.isArray(resolvedGame?.sections) ? resolvedGame.sections : [];
  const customStatsBlock = rawSections.find(b => b.blockType === 'statsStrip') as
    | { stats?: Array<{ value: string; label: string }> }
    | undefined;
  const remainingSections = rawSections.filter(b => b.blockType !== 'statsStrip');

  const autoStats: Array<{ value: string; label: string }> = [];
  if (resolvedGame?.typicalAgeRange) {
    autoStats.push({ value: `Ages ${resolvedGame.typicalAgeRange}`, label: 'Recommended age range' });
  }
  if (resolvedGame?.playerCountLabel) {
    autoStats.push({ value: resolvedGame.playerCountLabel, label: 'Table & classroom format' });
  }
  if (resolvedGame?.sessionDurationLabel) {
    autoStats.push({ value: resolvedGame.sessionDurationLabel, label: 'Typical game session' });
  }
  if (resolvedGame?.formats?.length) {
    autoStats.push({
      value: `${resolvedGame.formats.length}`,
      label: `Available ${resolvedGame.formats.length === 1 ? 'edition' : 'editions & formats'}`
    });
  }
  if (resolvedGame?.learningDomain?.length) {
    autoStats.push({
      value: `${resolvedGame.learningDomain.length}`,
      label: 'Core communication & grammar domains'
    });
  }
  const heroStats = customStatsBlock?.stats?.length ? customStatsBlock.stats : autoStats;

  const isSelfHref = (href?: string | null) =>
    !href || href === `/games/${slug}` || href === `/${slug}`;
  const heroPrimaryHref = isSelfHref(resolvedGame?.ctaHref) ? '/book-a-demo' : resolvedGame!.ctaHref;
  const heroPrimaryLabel = isSelfHref(resolvedGame?.ctaHref)
    ? `Book a ${displayTitle} Demo`
    : resolvedGame?.ctaLabel || 'Book a Demo / Enquire';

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
          <section className="tricks-game-hero">
            <div className="container tricks-nep-grid">
              <div>
                {logoSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoSrc}
                    alt={resolvedGame?.productLogoAlt || displayTitle}
                    width={240}
                    height={84}
                    style={{ height: '62px', width: 'auto', marginBottom: '16px', objectFit: 'contain' }}
                  />
                ) : null}
                <span className="tricks-kicker">TRICKS Original Game</span>
                <h1 className="tricks-hero-h1" style={{ maxWidth: 'none', marginBottom: '12px' }}>
                  {displayTitle}
                </h1>
                {resolvedGame?.tagline ? (
                  <p className="tricks-game-hero-tagline">
                    <span>{resolvedGame.tagline}</span>
                  </p>
                ) : null}
                <p className="tricks-lead-compact" style={{ marginBottom: '20px' }}>
                  {resolvedGame?.shortSummary}
                </p>

                {resolvedGame?.highlights?.length ? (
                  <ul className="tricks-game-hero-highlights" aria-label={`${displayTitle} key highlights`}>
                    {resolvedGame.highlights.slice(0, 3).map((hl, i) => (
                      <li key={`${hl.title}-${i}`} className="tricks-game-highlight-pill">
                        <CheckCircle2 size={16} strokeWidth={2.2} aria-hidden="true" />
                        <span>{hl.title}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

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
                  <Link href={sanitizeHref(heroPrimaryHref, '/book-a-demo')} className="tricks-btn tricks-btn-primary">
                    <span>{heroPrimaryLabel}</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <a href="#game-details" className="tricks-btn tricks-btn-secondary">
                    <span>See How It Plays</span>
                  </a>
                </div>
              </div>

              <div>
                {packSrc || showcaseSrc ? (
                  <div className="tricks-game-stage">
                    {packSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={packSrc}
                        alt={resolvedGame?.packagingAlt || `${displayTitle} packaging`}
                        width={1000}
                        height={780}
                        className="tricks-game-stage-main"
                      />
                    ) : null}
                    {showcaseSrc && showcaseSrc !== packSrc ? (
                      <div className="tricks-game-stage-inset">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={showcaseSrc}
                          alt={resolvedGame?.showcaseAlt || `${displayTitle} gameplay scene`}
                          width={640}
                          height={360}
                          className="tricks-game-stage-inset-img"
                        />
                      </div>
                    ) : null}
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

          {heroStats.length ? (
            <section className="band-brown">
              <div className="container stats-grid">
                {heroStats.map((st, i) => (
                  <div key={`${st.value}-${i}`} className="stat-item">
                    <span className="stat-num">{st.value}</span>
                    <span className="stat-label">{st.label}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <div id="game-details">
            {remainingSections.length ? (
              <BlockRenderer
                blocks={remainingSections}
                faqs={gameFaqs.length ? gameFaqs : allFaqs}
                testimonials={gameTestimonials.length ? gameTestimonials : allTestimonials}
                resources={gameResources.length ? gameResources : allResources}
                games={games}
                settings={settings}
                sourcePath={`/games/${slug}`}
              />
            ) : null}
          </div>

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

                {resolvedGame?.learningDomain?.length ? (
                  <div className="tricks-game-skills-bar">
                    <span className="tricks-game-skills-label">
                      <Sparkles size={15} aria-hidden="true" />
                      <span>Skills Developed:</span>
                    </span>
                    <div className="pill-wrap">
                      {resolvedGame.learningDomain.map((d, i) => (
                        <span key={`${d.skill}-${i}`} className="situation-pill">
                          {d.skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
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

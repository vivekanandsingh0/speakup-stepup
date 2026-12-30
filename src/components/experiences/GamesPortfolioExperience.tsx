import { ArrowRight, Globe, Layers, Package, Upload } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import type { CmsGameDoc } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';
import { InteractiveCardSurface, RevealBlock } from '../motion/TricksMotion';

const FALLBACK_GAMES: CmsGameDoc[] = [
  {
    id: 'speak-up-step-up',
    title: 'Speak Up Step Up',
    slug: 'speak-up-step-up',
    sortOrder: 1,
    published: true,
    status: 'available',
    tagline: 'From English Knowledge to Confident Speaking',
    shortSummary:
      'A classroom-ready English speaking board and card game turning grammar and seven tenses into lively spoken turns without translation.',
    accentHex: '#F6C84A',
    productLogoFallbackUrl: BRAND_ASSETS.speakUpLogo,
    productLogoAlt: 'Speak Up Step Up logo',
    packagingFallbackUrl: BRAND_ASSETS.speakUpBox,
    packagingAlt: 'Speak Up Step Up card game box and category cards',
    showcaseFallbackUrl: BRAND_ASSETS.speakUpJourney,
    showcaseAlt: 'Five-Step Speaker Journey',
    formats: [
      {
        formatType: 'physical',
        availabilityLabel: 'Physical Card / Board Game',
        description: 'Complete tabletop kit for classrooms, trainers, and learning centers.',
        actionLabel: 'Book Demo Kit',
        actionHref: '/book-a-demo'
      },
      {
        formatType: 'hybrid',
        availabilityLabel: 'Hybrid — Coming Soon',
        description: 'Physical classroom decks paired with digital round tracking.',
        actionLabel: 'Join Waitlist',
        actionHref: '/book-a-demo'
      },
      {
        formatType: 'online',
        availabilityLabel: 'Online — Coming Soon',
        description: 'Full online edition in development; sample practice round live today.',
        actionLabel: 'Try Sample Round',
        actionHref: '/game.html'
      }
    ],
    ctaLabel: 'Explore Speak Up Step Up',
    ctaHref: '/games/speak-up-step-up'
  },
  {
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
    packagingAlt: 'Whaaat!? card game box featuring The Red Hint Deck and The Green Fundoo Match Deck',
    showcaseFallbackUrl: BRAND_ASSETS.whaaatClassroomRound,
    showcaseAlt: 'Classroom round of Whaaat!? with Teacher as Judge and student pitching',
    formats: [
      {
        formatType: 'online',
        availabilityLabel: 'Online — Free',
        description: 'Free digital experience ready for individual learners and groups.'
      },
      {
        formatType: 'physical',
        availabilityLabel: 'Physical Cards — B2B & B2C',
        description: 'Red Hint Deck (Nouns) & Green Fundoo Match Deck (Adjectives) for schools and homes.'
      }
    ],
    ctaLabel: 'Explore Whaaat!?',
    ctaHref: '/games/whaaat'
  }
];

function FormatIcon({ type }: { type: string }) {
  if (type === 'online') return <Globe size={14} strokeWidth={2.1} aria-hidden="true" />;
  if (type === 'hybrid') return <Layers size={14} strokeWidth={2.1} aria-hidden="true" />;
  return <Package size={14} strokeWidth={2.1} aria-hidden="true" />;
}

export function GamesPortfolioExperience({
  block,
  games
}: {
  block: Record<string, unknown>;
  games?: CmsGameDoc[];
}) {
  const eyebrow = String(block.eyebrow || 'Meet the Games');
  const heading = String(block.heading || 'Distinctive Learning Worlds Under One Roof.');
  const subheading = String(
    block.subheading ||
      'Every TRICKS game preserves its own gameplay mechanic and aesthetic identity while sharing one human-centered studio standard.'
  );
  const emptySlotHint = typeof block.emptySlotHint === 'string' && block.emptySlotHint.trim() ? block.emptySlotHint.trim() : '';

  const items = games && games.length > 0 ? games : FALLBACK_GAMES;

  return (
    <section className="tricks-section tricks-portfolio-section" aria-labelledby="portfolio-heading">
      <div className="container">
        <RevealBlock className="tricks-section-header tricks-split-header">
          <div>
            <span className="tricks-kicker">{eyebrow}</span>
            <h2 id="portfolio-heading" className="tricks-h2">
              {heading}
            </h2>
          </div>
          <p className="tricks-lead-compact">{subheading}</p>
        </RevealBlock>

        <div className="tricks-portfolio-stack">
          {items.map((game, index) => {
            const isFeaturedDark = index % 2 === 0;
            const logoSrc = game.productLogo?.supabaseUrl || game.productLogo?.url || game.productLogoFallbackUrl || '';
            const packagingSrc =
              game.packagingImage?.supabaseUrl || game.packagingImage?.url || game.packagingFallbackUrl || '';
            const showcaseSrc =
              game.showcaseImage?.supabaseUrl || game.showcaseImage?.url || game.showcaseFallbackUrl || '';

            return (
              <RevealBlock key={game.slug} delay={0.05}>
                <InteractiveCardSurface
                  className={`tricks-game-spread ${isFeaturedDark ? 'is-dark-spread' : 'is-light-spread'}`}
                >
                  <div className="tricks-spread-content">
                    <div className="tricks-spread-top">
                      <span className="tricks-spread-index">Game {String(index + 1).padStart(2, '0')}</span>
                      {logoSrc ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={logoSrc}
                          alt={game.productLogoAlt || game.title}
                          width={160}
                          height={54}
                          loading="lazy"
                          className="tricks-spread-logo"
                        />
                      ) : null}
                    </div>

                    <h3 className="tricks-spread-title">{game.title}</h3>
                    <p className="tricks-spread-tagline">{game.tagline}</p>
                    <p className="tricks-spread-summary">{game.shortSummary}</p>

                    {game.formats && game.formats.length > 0 ? (
                      <ul className="tricks-format-badges" aria-label={`${game.title} formats`}>
                        {game.formats.map((fmt, i) => (
                          <li key={`${fmt.formatType}-${i}`} className="tricks-format-pill">
                            <FormatIcon type={fmt.formatType} />
                            <span>{fmt.availabilityLabel}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <div className="tricks-spread-actions">
                      <Link
                        href={sanitizeHref(game.ctaHref || `/games/${game.slug}`, '/games')}
                        className={`tricks-btn ${isFeaturedDark ? 'tricks-btn-yellow' : 'tricks-btn-primary'}`}
                      >
                        <span>{game.ctaLabel || `Explore ${game.title}`}</span>
                        <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  <div className="tricks-spread-media">
                    {packagingSrc ? (
                      <div className="tricks-spread-media-composite">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={packagingSrc}
                          alt={game.packagingAlt || `${game.title} packaging`}
                          width={1423}
                          height={1105}
                          loading="lazy"
                          className="tricks-spread-pack-img"
                        />
                        {showcaseSrc ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={showcaseSrc}
                            alt={game.showcaseAlt || `${game.title} gameplay visual`}
                            width={2172}
                            height={724}
                            loading="lazy"
                            className="tricks-spread-sub-img"
                          />
                        ) : null}
                      </div>
                    ) : (
                      <div className="tricks-asset-slot" aria-label={`${game.title} official media slot`}>
                        <div className="tricks-asset-slot-inner">
                          <Upload size={24} strokeWidth={1.8} aria-hidden="true" />
                          <span className="tricks-slot-title">{game.title} — Official Product Media Slot</span>
                          <span className="tricks-slot-note">
                            {emptySlotHint || (
                              <>
                                Upload original {game.title} logo, card artwork, packaging, and gameplay screens in CMS Admin (
                                <code>/admin/collections/games</code>) — zero placeholder graphics invented.
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </InteractiveCardSurface>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}

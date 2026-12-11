import Link from 'next/link';
import React from 'react';
import { sanitizeHref } from '@/lib/security/sanitize';
import { ResourceDownloadLink } from './ResourceDownloadLink';

export interface HeroMediaAsset {
  src: string;
  width?: number;
  height?: number;
}

export interface HeroHighlightItem {
  icon?: string | null;
  text?: string | null;
}

export interface HeroStepItem {
  number?: string | null;
  label?: string | null;
  tone?: string | null;
}

export interface HeroShowcaseProps {
  block: Record<string, unknown>;
  primaryImage: HeroMediaAsset;
  secondaryImage: HeroMediaAsset;
  cardsImage?: HeroMediaAsset;
}

const DEFAULT_STEPS_ALT =
  'Five-Step Speaker Journey: 1. Starter, 2. Talker, 3. Speaker, 4. Presenter, 5. Star Speaker';

function renderHeadingWithHighlight(heading: string, highlight: string) {
  const cleanHighlight = highlight.trim();
  if (!cleanHighlight) return heading;
  const idx = heading.toLowerCase().indexOf(cleanHighlight.toLowerCase());
  if (idx === -1) return heading;

  const before = heading.slice(0, idx);
  const match = heading.slice(idx, idx + cleanHighlight.length);
  const after = heading.slice(idx + cleanHighlight.length);

  return (
    <>
      {before}
      <span className="hero-ref-highlight-phrase">
        <span className="hero-ref-highlight-text">{match}</span>
        <svg
          className="hero-ref-highlight-brush"
          viewBox="0 0 340 22"
          fill="none"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <path
            d="M4 16.5C88 5.5 215 3.5 336 11"
            stroke="url(#heroRefBrushGrad)"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="heroRefBrushGrad" x1="4" y1="16" x2="336" y2="11" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5B51B" />
              <stop offset="55%" stopColor="#F7CA23" />
              <stop offset="100%" stopColor="#FFD447" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      {after}
    </>
  );
}

function HighlightIcon({ icon }: { icon?: string | null }) {
  switch (icon) {
    case 'layers':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3.5L3.5 8l8.5 4.5L20.5 8 12 3.5z" fill="#E99A22" fillOpacity="0.18" stroke="#C77412" strokeWidth="1.85" strokeLinejoin="round" />
          <path d="M3.5 12.2L12 16.7l8.5-4.5" stroke="#C77412" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M3.5 16.4L12 20.9l8.5-4.5" stroke="#E99A22" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'classroom':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8.5" r="2.75" stroke="#C77412" strokeWidth="1.85" />
          <circle cx="6.2" cy="10" r="2" stroke="#E99A22" strokeWidth="1.75" />
          <circle cx="17.8" cy="10" r="2" stroke="#E99A22" strokeWidth="1.75" />
          <path d="M7.5 18.5c0-2.3 2-3.9 4.5-3.9s4.5 1.6 4.5 3.9" stroke="#C77412" strokeWidth="1.85" strokeLinecap="round" />
          <path d="M3 18.5c0-1.7 1.3-2.9 3.1-2.9" stroke="#E99A22" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M21 18.5c0-1.7-1.3-2.9-3.1-2.9" stroke="#E99A22" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'target':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.2" stroke="#C77412" strokeWidth="1.85" />
          <circle cx="12" cy="12" r="4.6" stroke="#E99A22" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="1.6" fill="#C77412" />
          <path d="M16 8l4-4m0 0h-2.8M20 4v2.8" stroke="#E99A22" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

function HeroCtaButton({
  href,
  label,
  sublabel,
  downloadName,
  variant
}: {
  href: string;
  label: string;
  sublabel?: string;
  downloadName?: string;
  variant: 'primary' | 'secondary';
}) {
  const isStaticHtml = href.endsWith('.html');
  const className = variant === 'primary' ? 'hero-ref-cta hero-ref-cta-gold' : 'hero-ref-cta hero-ref-cta-outline';

  const inner = (
    <>
      <span className="hero-ref-cta-icon" aria-hidden="true">
        {variant === 'primary' ? (
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path d="M6.2 4.3a1 1 0 011.5-.85l8.8 5.7a1 1 0 010 1.7l-8.8 5.7a1 1 0 01-1.5-.85V4.3z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
            <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
          </svg>
        )}
      </span>
      <span className="hero-ref-cta-text">
        <span className="hero-ref-cta-main">{label}</span>
        {sublabel ? <span className="hero-ref-cta-sub">{sublabel}</span> : null}
      </span>
      {variant === 'secondary' ? (
        <span className="hero-ref-cta-chevron" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7.5 5l5 5-5 5" />
          </svg>
        </span>
      ) : null}
    </>
  );

  if (downloadName) {
    return (
      <ResourceDownloadLink href={href} downloadName={downloadName} className={className}>
        {inner}
      </ResourceDownloadLink>
    );
  }

  if (isStaticHtml || href.startsWith('http://') || href.startsWith('https://')) {
    return (
      <a href={href} className={className}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

export function HeroShowcase({ block, primaryImage, secondaryImage }: HeroShowcaseProps) {
  const showShowcase = block.showShowcase !== false;

  const heading = String(block.heading || 'From English Knowledge to Confident Speaking');
  const headingHighlight = String(block.headingHighlight || 'Confident Speaking');
  const subheading = String(
    block.subheading || 'A play-based, classroom-ready game that turns grammar and tenses into real speaking practice.'
  );

  const highlights = Array.isArray(block.highlights)
    ? (block.highlights as HeroHighlightItem[]).filter(item => item?.text)
    : [
        { icon: 'target', text: 'Practice by doing' },
        { icon: 'layers', text: 'A structured 5-step journey' },
        { icon: 'classroom', text: 'Easy to use in your classroom' }
      ];

  const cmsSteps = Array.isArray(block.showcaseSteps)
    ? (block.showcaseSteps as HeroStepItem[]).filter(step => step?.label)
    : [];
  const journeyAlt =
    cmsSteps.length > 0
      ? `Five-Step Speaker Journey: ${cmsSteps.map((step, i) => `${step.number || i + 1}. ${step.label}`).join(', ')}`
      : DEFAULT_STEPS_ALT;

  const primaryHref = sanitizeHref(String(block.primaryCtaHref || '/game.html'), '/game.html');
  const primaryLabel = String(block.primaryCtaLabel || 'Play a Game');
  const primarySublabel = String(block.primaryCtaSublabel || '(Try a Sample Round)');

  const secondaryHref = sanitizeHref(String(block.secondaryCtaHref || '/for-schools-and-colleges'), '/for-schools-and-colleges');
  const secondaryLabel = String(block.secondaryCtaLabel || 'Explore the Card Game');
  const secondarySublabel = String(block.secondaryCtaSublabel || '(Kit, Cards & Classroom Use)');
  const secondaryDownload = String(block.secondaryDownloadName || '');

  const sentenceBefore = String(block.showcaseSentenceBefore || 'I');
  const sentenceHighlight = String(block.showcaseSentenceHighlight || 'read');
  const sentenceAfter = String(block.showcaseSentenceAfter || 'a book yesterday at the library.');

  const mascotSrc = primaryImage.src || '/assets/maascot.png';
  const mascotAlt = String(block.primaryImageAlt || 'Speak Up Step Up student mascot speaking aloud confidently');
  const boxSrc = secondaryImage.src || '/assets/gamebox2.png';
  const boxAlt = String(
    block.secondaryImageAlt || 'Speak Up Step Up The English Speaking Card Game box and four category cards'
  );

  return (
    <section className="hero-ref-section">
      <div className="hero-ref-canvas">
        {/* Zone 1: Headline, Copy & Benefit Pills */}
        <div className="hero-ref-copy">
          {block.eyebrow ? <p className="eyebrow">{String(block.eyebrow)}</p> : null}
          <h1 className="hero-ref-h1">{renderHeadingWithHighlight(heading, headingHighlight)}</h1>
          <p className="hero-ref-lead">{subheading}</p>

          {highlights.length > 0 ? (
            <ul className="hero-ref-benefits" aria-label="Key benefits">
              {highlights.map((item, idx) => (
                <li key={`${item.text}-${idx}`} className="hero-ref-benefit-pill">
                  <span className="hero-ref-benefit-icon">
                    <HighlightIcon icon={item.icon} />
                  </span>
                  <span className="hero-ref-benefit-text">{String(item.text)}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* Zone 2: Connected Visual Game Story ([Cards] -> [Sentence + Mic] -> [Waveform] -> [Student in Classroom]) */}
        {showShowcase ? (
          <div className="hero-ref-story-upper">
            {/* Soft sunlit Indian classroom depth behind the speaking student */}
            <div className="hero-ref-classroom-bg" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/hero-classroom-backdrop.webp"
                alt=""
                width={1152}
                height={864}
                className="hero-ref-classroom-img"
              />
            </div>

            <div className="hero-ref-cards-cluster" aria-label="Sample game cards: Situation plus Verb">
              <div className="hero-ref-cards-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/situationcard.png"
                  alt="Speak Up Situation card: Yesterday at the library"
                  width={1080}
                  height={1456}
                  className="hero-ref-card hero-ref-card-situation"
                />
                <span className="hero-ref-plus" aria-hidden="true">
                  +
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/verbcard.png"
                  alt="Speak Up Verb card: READ"
                  width={1080}
                  height={1456}
                  className="hero-ref-card hero-ref-card-verb"
                />
              </div>
            </div>

            {/* Curved golden arrow sweeping up-right from enlarged cards into the spoken sentence */}
            <svg className="hero-ref-cards-to-sentence-arrow" viewBox="0 0 72 48" fill="none" aria-hidden="true">
              <path
                d="M6 36C24 30 38 19 54 14"
                stroke="url(#heroRefCardsArrow)"
                strokeWidth="6.5"
                strokeLinecap="round"
                className="hero-ref-arrow-stroke"
              />
              <path d="M47 4L67 11L53 27L47 4Z" fill="url(#heroRefCardsArrow)" className="hero-ref-arrow-head" />
              <defs>
                <linearGradient id="heroRefCardsArrow" x1="6" y1="36" x2="67" y2="11" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFE15D" />
                  <stop offset="55%" stopColor="#F7CA23" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
            </svg>

            {/* Green sentence pill above + Blue attached Mic & Waveform streaming horizontally to mascot */}
            <div className="hero-ref-sentence-cluster">
              <div className="hero-ref-sentence-pill">
                <p className="hero-ref-sentence-text">
                  {sentenceBefore}{' '}
                  <mark className="hero-ref-spoken-word">{sentenceHighlight}</mark>{' '}
                  {sentenceAfter}
                </p>
              </div>

              <div className="hero-ref-voice-chain">
                <div className="hero-ref-mic-wrap">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/microphone.png"
                    alt="Speaking microphone icon"
                    width={1312}
                    height={1199}
                    className="hero-ref-mic-img"
                  />
                </div>
                <div className="hero-ref-wave-wrap" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/waveform.png"
                    alt=""
                    width={2172}
                    height={724}
                    className="hero-ref-wave-img"
                  />
                </div>
              </div>
            </div>

            {/* Prominent Speaking Student integrated into classroom background at right end */}
            <div className="hero-ref-mascot-layer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mascotSrc}
                alt={mascotAlt}
                width={primaryImage.width || 1312}
                height={primaryImage.height || 1199}
                fetchPriority="high"
                className="hero-ref-mascot-img"
              />
            </div>
          </div>
        ) : (
          <div className="hero-ref-story-upper">
            <div className="hero-ref-mascot-layer hero-ref-mascot-solo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mascotSrc}
                alt={mascotAlt}
                width={primaryImage.width || 1312}
                height={primaryImage.height || 1199}
                fetchPriority="high"
                className="hero-ref-mascot-img"
              />
            </div>
          </div>
        )}

        {/* Zone 3: Five-Step Speaker Journey Staircase */}
        {showShowcase ? (
          <div className="hero-ref-steps-zone" aria-label="Five-step speaker learning journey">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/Five-Step%20Speaker%20Journey.png"
              alt={journeyAlt}
              width={2172}
              height={724}
              className="hero-ref-journey-img"
            />
          </div>
        ) : null}

        {/* Zone 4: Physical Game Box + 4 Cards (Bottom-Left) */}
        <div className="hero-ref-box-zone">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={boxSrc}
            alt={boxAlt}
            width={secondaryImage.width || 1423}
            height={secondaryImage.height || 1105}
            className="hero-ref-box-img"
          />
        </div>

        {/* Zone 5: Dual Pill CTAs (Bottom Center-Right) */}
        <div className="hero-ref-ctas-zone">
          <HeroCtaButton
            href={primaryHref}
            label={primaryLabel}
            sublabel={primarySublabel}
            variant="primary"
          />
          {secondaryLabel && secondaryHref ? (
            <HeroCtaButton
              href={secondaryHref}
              label={secondaryLabel}
              sublabel={secondarySublabel}
              downloadName={secondaryDownload || undefined}
              variant="secondary"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

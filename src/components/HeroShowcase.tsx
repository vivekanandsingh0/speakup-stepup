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

const STEP_PLATFORM_ASSETS = [
  { src: '/assets/step1.png', width: 1536, height: 1024, defaultLabel: '1. Starter' },
  { src: '/assets/step2.png', width: 1536, height: 1024, defaultLabel: '2. Talker' },
  { src: '/assets/step3.png', width: 1536, height: 1024, defaultLabel: '3. Speaker' },
  { src: '/assets/step4.png', width: 1536, height: 1024, defaultLabel: '4. Presenter' },
  { src: '/assets/step5.png', width: 1536, height: 1024, defaultLabel: '5. Star Speaker' }
];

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
        {/* Right Mascot Visual Anchor */}
        <div className="hero-ref-mascot-layer" aria-hidden="true">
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

        {/* Zone 2: Situation + Verb Cards & Down Arrow */}
        {showShowcase ? (
          <div className="hero-ref-cards-zone" aria-label="Sample game cards: Situation plus Verb">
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

            <svg className="hero-ref-arrow-down" viewBox="0 0 46 42" fill="none" aria-hidden="true">
              <path
                d="M23 4C25 13 25 22 23 30"
                stroke="url(#heroRefArrowDown)"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <path d="M11 23l12 15 12-15H11z" fill="url(#heroRefArrowDown)" />
              <defs>
                <linearGradient id="heroRefArrowDown" x1="23" y1="4" x2="23" y2="38" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFE15D" />
                  <stop offset="100%" stopColor="#F5B51B" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        ) : null}

        {/* Zone 3: Sentence Bar + Microphone + Waveform */}
        {showShowcase ? (
          <div className="hero-ref-sentence-zone">
            <div className="hero-ref-sentence-wrap">
              <div className="hero-ref-sentence-pill">
                <p className="hero-ref-sentence-text">
                  {sentenceBefore}{' '}
                  <mark className="hero-ref-spoken-word">{sentenceHighlight}</mark>{' '}
                  {sentenceAfter}
                </p>
              </div>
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
        ) : null}

        {/* Zone 4: Five-Step Learning Progression */}
        {showShowcase ? (
          <div className="hero-ref-steps-zone" aria-label="Five-step speaker learning journey">
            <svg
              className="hero-ref-steps-path"
              viewBox="0 0 960 115"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M42 86 C200 94, 340 84, 510 74 C685 62, 815 44, 922 18"
                stroke="url(#heroRefPathGlow)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeOpacity="0.34"
              />
              <path
                d="M42 86 C200 94, 340 84, 510 74 C685 62, 815 44, 922 18"
                stroke="url(#heroRefPathGold)"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              <path d="M906 9 L946 12 L922 40 Z" fill="#F5B51B" />
              <defs>
                <linearGradient id="heroRefPathGold" x1="42" y1="86" x2="938" y2="14" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFE15D" />
                  <stop offset="55%" stopColor="#F7CA23" />
                  <stop offset="100%" stopColor="#F5B51B" />
                </linearGradient>
                <linearGradient id="heroRefPathGlow" x1="42" y1="86" x2="938" y2="14" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FEF08A" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
            </svg>

            <ol className="hero-ref-steps-list">
              {STEP_PLATFORM_ASSETS.map((asset, i) => {
                const cmsStep = cmsSteps[i];
                const stepLabel = cmsStep ? `${cmsStep.number || i + 1}. ${cmsStep.label}` : asset.defaultLabel;
                return (
                  <li key={asset.src} className={`hero-ref-step-item hero-ref-step-${i + 1}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.src}
                      alt={stepLabel}
                      width={asset.width}
                      height={asset.height}
                      className="hero-ref-step-img"
                    />
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}

        {/* Zone 5: Physical Game Box + 4 Cards (Bottom-Left) */}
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

        {/* Zone 6: Dual Pill CTAs (Bottom Center-Right) */}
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

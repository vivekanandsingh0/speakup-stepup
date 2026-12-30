'use client';

import { ArrowRight, CheckCircle2, Globe, Layers, Package, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import { resolveCmsMedia } from '@/lib/cms/mediaUrl';
import type { CmsGameDoc } from '@/lib/cms/queries';
import { RevealBlock } from '../motion/TricksMotion';

type FormatKey = 'physical' | 'hybrid' | 'online';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FormatTabConfig {
  formatKey: FormatKey;
  label: string;
  headline: string;
  description: string;
  primaryImage: string;
  primaryAlt: string;
  secondaryImage?: string;
  secondaryAlt?: string;
}

const DEFAULT_FORMAT_META: Record<FormatKey, FormatTabConfig> = {
  physical: {
    formatKey: 'physical',
    label: 'Physical',
    headline: 'Tactile cards & tabletop interaction that turn any classroom table into an arena.',
    description:
      'Designed for zero-screen focus, physical movement, small-group turn taking, and instant teacher facilitation.',
    primaryImage: BRAND_ASSETS.speakUpBox,
    primaryAlt: 'Speak Up Step Up physical card box and four category cards',
    secondaryImage: BRAND_ASSETS.speakUpVerbCards,
    secondaryAlt: 'Physical Verb Set cards'
  },
  hybrid: {
    formatKey: 'hybrid',
    label: 'Hybrid',
    headline: 'Physical tabletop cards connected seamlessly with digital turn tracking and scoring.',
    description:
      'Combines tactile card play in the room with digital turn timers, speaker progression milestones, and cohort insights.',
    primaryImage: BRAND_ASSETS.speakUpAppScreens,
    primaryAlt: 'Digital companion leaderboard paired with physical cards',
    secondaryImage: BRAND_ASSETS.speakUpFourCards,
    secondaryAlt: 'Physical four sentence-type cards'
  },
  online: {
    formatKey: 'online',
    label: 'Online',
    headline: 'Browser-based practice ready for remote warm-ups, homework, or family discovery.',
    description:
      'Whaaat!? offers free online play; Speak Up Step Up Online is coming soon (try our standalone practice round today).',
    primaryImage: BRAND_ASSETS.speakUpAppScreens,
    primaryAlt: 'Interactive digital turn screen and progress view'
  }
};

export function FormatEcosystemExperience({
  block,
  games
}: {
  block: Record<string, unknown>;
  games?: CmsGameDoc[];
}) {
  const [activeFormat, setActiveFormat] = useState<FormatKey>('physical');

  const eyebrow = String(block.eyebrow || 'Different Ways to Play');
  const heading = String(block.heading || 'Physical, Hybrid, and Online.');
  const subheading = String(
    block.subheading ||
      'Choose the format that fits your classroom timetable, hybrid lab, or self-paced home session.'
  );

  const mergedFormats = useMemo(() => {
    const map: Record<FormatKey, FormatTabConfig> = { ...DEFAULT_FORMAT_META };
    const cmsList = Array.isArray(block.formats) ? (block.formats as Array<Record<string, unknown>>) : [];
    for (const row of cmsList) {
      const k = String(row.formatKey || '') as FormatKey;
      if (k !== 'physical' && k !== 'hybrid' && k !== 'online') continue;
      const base = map[k];
      const pri = resolveCmsMedia(row.primaryImg, row.primaryUrl, base.primaryImage, String(row.primaryAlt || base.primaryAlt));
      const sec = resolveCmsMedia(row.secondaryImg, row.secondaryUrl, base.secondaryImage || '', String(row.secondaryAlt || base.secondaryAlt || ''));
      map[k] = {
        formatKey: k,
        label: String(row.tabLabel || base.label),
        headline: String(row.headline || base.headline),
        description: String(row.description || base.description),
        primaryImage: pri.src,
        primaryAlt: pri.alt || base.primaryAlt,
        secondaryImage: sec.src || undefined,
        secondaryAlt: sec.alt || base.secondaryAlt
      };
    }
    return map;
  }, [block.formats]);

  const meta = mergedFormats[activeFormat];

  const supportedGames = useMemo(() => {
    if (!games || games.length === 0) {
      if (activeFormat === 'physical') {
        return [
          { title: 'Speak Up Step Up', availability: 'Physical Card/Board Game', href: '/games/speak-up-step-up' },
          { title: 'Whaaat!?', availability: 'Physical Cards (B2B & B2C)', href: '/games/whaaat' }
        ];
      }
      if (activeFormat === 'hybrid') {
        return [{ title: 'Speak Up Step Up', availability: 'Coming Soon', href: '/games/speak-up-step-up' }];
      }
      return [
        { title: 'Whaaat!?', availability: 'Free Online', href: '/games/whaaat' },
        { title: 'Speak Up Step Up', availability: 'Coming Soon (Sample Round Live)', href: '/game.html' }
      ];
    }

    return games
      .map(g => {
        const match = g.formats?.find(f => f.formatType === activeFormat);
        if (!match) return null;
        return {
          title: g.title,
          availability: match.availabilityLabel,
          href: match.actionHref || `/games/${g.slug}`
        };
      })
      .filter((x): x is { title: string; availability: string; href: string } => Boolean(x));
  }, [activeFormat, games]);

  return (
    <section className="tricks-section tricks-formats-section" aria-labelledby="formats-heading">
      <div className="container">
        <RevealBlock className="tricks-section-header tricks-split-header">
          <div>
            <span className="tricks-kicker">{eyebrow}</span>
            <h2 id="formats-heading" className="tricks-h2">
              {heading}
            </h2>
          </div>
          <p className="tricks-lead-compact">{subheading}</p>
        </RevealBlock>

        <div className="tricks-formats-grid">
          <div className="tricks-formats-left">
            <div className="tricks-format-tabs" role="tablist" aria-label="Game format options">
              {(['physical', 'hybrid', 'online'] as FormatKey[]).map(key => {
                const selected = activeFormat === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    id={`tab-${key}`}
                    aria-selected={selected}
                    aria-controls={`panel-${key}`}
                    className={`tricks-format-tab ${selected ? 'is-active' : ''}`}
                    onClick={() => setActiveFormat(key)}
                  >
                    {selected ? <motion.span layoutId="activeFormatBg" className="tricks-tab-pill-bg" transition={{ duration: 0.25, ease: EASE }} /> : null}
                    <span className="tricks-tab-label">
                      {key === 'physical' ? <Package size={16} aria-hidden="true" /> : key === 'hybrid' ? <Layers size={16} aria-hidden="true" /> : <Globe size={16} aria-hidden="true" />}
                      <span>{mergedFormats[key].label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div role="tabpanel" id={`panel-${activeFormat}`} aria-labelledby={`tab-${activeFormat}`} className="tricks-format-details">
              <h3 className="tricks-format-title">{meta.headline}</h3>
              <p className="tricks-format-body">{meta.description}</p>

              <div className="tricks-format-support">
                <span className="tricks-format-support-label">Games Supporting {meta.label}:</span>
                <ul className="tricks-format-list">
                  {supportedGames.map(item => (
                    <li key={item.title} className="tricks-format-item">
                      <div className="tricks-format-item-info">
                        <CheckCircle2 size={17} className="tricks-format-check" aria-hidden="true" />
                        <div>
                          <strong>{item.title}</strong>
                          <span>{item.availability}</span>
                        </div>
                      </div>
                      {item.href.endsWith('.html') ? (
                        <a href={item.href} className="tricks-inline-link">
                          <Play size={14} fill="currentColor" aria-hidden="true" />
                          <span>Try Round</span>
                        </a>
                      ) : (
                        <Link href={item.href} className="tricks-inline-link">
                          <span>Details</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="tricks-formats-stage">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFormat}
                className={`tricks-format-visual-scene is-${activeFormat}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={meta.primaryImage}
                  alt={meta.primaryAlt}
                  width={1423}
                  height={1105}
                  loading="lazy"
                  className="tricks-format-main-img"
                />
                {meta.secondaryImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={meta.secondaryImage}
                    alt={meta.secondaryAlt || ''}
                    width={1774}
                    height={887}
                    loading="lazy"
                    className="tricks-format-sub-img"
                  />
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

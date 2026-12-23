'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import React, { useRef, useState } from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import { resolveCmsMedia } from '@/lib/cms/mediaUrl';
import { RevealBlock } from '../motion/TricksMotion';

export function PassiveToActiveExperience({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const containerRef = useRef<HTMLDivElement>(null);
  const [manualMode, setManualMode] = useState<'auto' | 'passive' | 'active'>('auto');

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.78', 'center 0.38']
  });

  const activeOpacityScroll = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const eyebrow = String(block.eyebrow || 'Why Bring Fun Into Learning?');
  const heading = String(block.heading || 'From Passive Learning to Active Participation.');
  const subheading = String(
    block.subheading ||
      'Real retention starts when learners stop silently copying notes and begin thinking, deciding, and speaking together.'
  );
  const passiveLabel = String(block.passiveLabel || 'Passive Classroom');
  const scrollLabel = String(block.scrollLabel || 'Scroll Reveal');
  const beforeBadge = String(block.beforeBadge || 'Before');
  const passiveSummary = String(
    block.passiveSummary ||
      'Learners listen quietly in straight rows while textbooks remain closed on authentic conversation.'
  );
  const activeLabel = String(block.activeLabel || 'Active Participation');
  const afterBadge = String(block.afterBadge || 'With TRICKS');
  const activeSummary = String(
    block.activeSummary ||
      'Tabletop cards spark turn-taking, discussion, spoken reasoning, and peer energy across every group.'
  );
  const passiveMedia = resolveCmsMedia(
    block.passiveImg,
    block.passiveImageUrl,
    BRAND_ASSETS.classroomPassive,
    'Classroom during passive lecture before game-based participation'
  );
  const activeMedia = resolveCmsMedia(
    block.activeImg,
    block.activeImageUrl,
    BRAND_ASSETS.classroomActive,
    'Identical classroom transformed into collaborative small-group card gameplay'
  );

  return (
    <section ref={containerRef} className="tricks-section tricks-transform-section" aria-labelledby="passive-active-heading">
      <div className="container">
        <RevealBlock className="tricks-section-header tricks-split-header">
          <div>
            <span className="tricks-kicker">{eyebrow}</span>
            <HeadingTag id="passive-active-heading" className="tricks-h2">
              {heading}
            </HeadingTag>
          </div>
          <p className="tricks-lead-compact">{subheading}</p>
        </RevealBlock>

        <div className="tricks-transform-controls" role="group" aria-label="Classroom state view">
          <button
            type="button"
            className={`tricks-toggle-btn ${manualMode === 'passive' ? 'is-selected' : ''}`}
            onClick={() => setManualMode(m => (m === 'passive' ? 'auto' : 'passive'))}
            aria-pressed={manualMode === 'passive'}
          >
            {passiveLabel}
          </button>
          <button
            type="button"
            className={`tricks-toggle-btn ${manualMode === 'auto' ? 'is-selected' : ''}`}
            onClick={() => setManualMode('auto')}
            aria-pressed={manualMode === 'auto'}
          >
            {scrollLabel}
          </button>
          <button
            type="button"
            className={`tricks-toggle-btn ${manualMode === 'active' ? 'is-selected' : ''}`}
            onClick={() => setManualMode(m => (m === 'active' ? 'auto' : 'active'))}
            aria-pressed={manualMode === 'active'}
          >
            {activeLabel}
          </button>
        </div>

        <div className="tricks-transform-stage">
          <div className="tricks-transform-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={passiveMedia.src}
              alt={passiveMedia.alt || 'Classroom during passive lecture'}
              width={passiveMedia.width || 1344}
              height={passiveMedia.height || 756}
              loading="lazy"
              className="tricks-transform-img"
            />
            <div className="tricks-transform-caption tricks-caption-passive">
              <span className="tricks-caption-badge">{beforeBadge}</span>
              <p>{passiveSummary}</p>
            </div>
          </div>

          <motion.div
            className="tricks-transform-overlay"
            style={
              manualMode === 'auto'
                ? { opacity: activeOpacityScroll }
                : { opacity: manualMode === 'active' ? 1 : 0, transition: 'opacity 0.45s ease' }
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeMedia.src}
              alt={activeMedia.alt || 'Classroom during active card gameplay'}
              width={activeMedia.width || 1344}
              height={activeMedia.height || 756}
              loading="lazy"
              className="tricks-transform-img"
            />
            <div className="tricks-transform-caption tricks-caption-active">
              <span className="tricks-caption-badge is-active">{afterBadge}</span>
              <p>{activeSummary}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

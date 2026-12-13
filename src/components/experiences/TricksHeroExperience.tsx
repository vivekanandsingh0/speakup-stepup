'use client';

import { ArrowRight, Compass, Play, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import React from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import type { CmsGameDoc } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TricksHeroExperience({
  block,
  games
}: {
  block: Record<string, unknown>;
  games?: CmsGameDoc[];
}) {
  const eyebrow = String(block.eyebrow || 'TRICKS Learning Games Studio');
  const heading = String(block.heading || 'Crafting Confident Communicators.');
  const subheading = String(
    block.subheading ||
      'We bring fun into learning through thoughtfully designed games and engaging experiences.'
  );
  const primaryLabel = String(block.primaryCtaLabel || 'Explore Our Games');
  const primaryHref = sanitizeHref(String(block.primaryCtaHref || '/games'), '/games');
  const secondaryLabel = String(block.secondaryCtaLabel || 'Discover Our Approach');
  const secondaryHref = sanitizeHref(String(block.secondaryCtaHref || '/approach'), '/approach');
  const liveRoundLabel = String(block.liveRoundLabel || 'Try Sample Round');
  const liveRoundHref = sanitizeHref(String(block.liveRoundHref || '/game.html'), '/game.html');

  const whaaat = games?.find(g => g.slug === 'whaaat');

  return (
    <section className="tricks-hero" aria-labelledby="tricks-hero-heading">
      <div className="tricks-hero-backdrop" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BRAND_ASSETS.classroomBackdrop}
          alt=""
          width={1152}
          height={864}
          className="tricks-hero-backdrop-img"
        />
      </div>

      <div className="container tricks-hero-grid">
        {/* Left Editorial Brand & Message */}
        <motion.div
          className="tricks-hero-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="tricks-eyebrow">
            <Sparkles size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>{eyebrow}</span>
          </span>

          <h1 id="tricks-hero-heading" className="tricks-hero-h1">
            {heading}
          </h1>

          <p className="tricks-hero-lead">{subheading}</p>

          <div className="tricks-hero-actions">
            <Link href={primaryHref} className="tricks-btn tricks-btn-primary">
              <span>{primaryLabel}</span>
              <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </Link>

            <Link href={secondaryHref} className="tricks-btn tricks-btn-secondary">
              <Compass size={17} strokeWidth={2} aria-hidden="true" />
              <span>{secondaryLabel}</span>
            </Link>

            <a href={liveRoundHref} className="tricks-btn tricks-btn-ghost">
              <Play size={15} fill="currentColor" aria-hidden="true" />
              <span>{liveRoundLabel}</span>
            </a>
          </div>

          <div className="tricks-hero-ecosystem-bar" aria-label="TRICKS game portfolio overview">
            <Link href="/games/speak-up-step-up" className="tricks-mini-chip">
              <span className="tricks-chip-dot tricks-chip-dot-yellow" aria-hidden="true" />
              <strong>Speak Up Step Up</strong>
              <span>Physical · Hybrid &amp; Online soon</span>
            </Link>
            <Link href="/games/whaaat" className="tricks-mini-chip">
              <span className="tricks-chip-dot tricks-chip-dot-orange" aria-hidden="true" />
              <strong>{whaaat?.title || 'Whaaat!?'}</strong>
              <span>Online Free · Cards B2B &amp; B2C</span>
            </Link>
          </div>
        </motion.div>

        {/* Right Curated Ecosystem Stage */}
        <motion.div
          className="tricks-hero-stage"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
          aria-label="TRICKS learning games ecosystem visual"
        >
          {/* Floating Interactive Card Story (Situation + Verb -> Spoken Sentence) */}
          <motion.div
            className="tricks-stage-cards"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
          >
            <div className="tricks-stage-card-pair">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_ASSETS.speakUpSituationCard}
                alt="Speak Up Step Up Situation Card"
                width={1080}
                height={1456}
                className="tricks-stage-card tricks-stage-card-left"
              />
              <span className="tricks-stage-plus" aria-hidden="true">
                +
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_ASSETS.speakUpVerbCard}
                alt="Speak Up Step Up Verb Card"
                width={1080}
                height={1456}
                className="tricks-stage-card tricks-stage-card-right"
              />
            </div>

            <div className="tricks-stage-speech-pill">
              <span className="tricks-stage-sentence">
                I <mark>read</mark> a book yesterday at the library.
              </span>
              <span className="tricks-stage-mic-badge" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={BRAND_ASSETS.speakUpMic} alt="" width={1312} height={1199} />
              </span>
            </div>
          </motion.div>

          {/* Speaking Student Participating in Classroom Scene */}
          <div className="tricks-stage-mascot-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND_ASSETS.speakUpMascot}
              alt="Student speaking confidently during classroom game play"
              width={1312}
              height={1199}
              fetchPriority="high"
              className="tricks-stage-mascot"
            />
          </div>

          {/* Physical Game Kit Presentation */}
          <motion.div
            className="tricks-stage-box-wrap"
            whileHover={{ y: -4 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND_ASSETS.speakUpBox}
              alt="Speak Up Step Up physical card game box and category cards"
              width={1423}
              height={1105}
              fetchPriority="high"
              className="tricks-stage-box"
            />
          </motion.div>

          {/* Companion Digital Gameplay Preview Frame */}
          <motion.div
            className="tricks-stage-digital-wrap"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
          >
            <div className="tricks-stage-digital-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_ASSETS.speakUpAppScreens}
                alt="Digital companion round and classroom insights interface"
                width={1600}
                height={1663}
                className="tricks-stage-digital-img"
              />
            </div>
          </motion.div>

          {/* Whaaat!? Product Callout Anchor inside Ecosystem */}
          <Link href="/games/whaaat" className="tricks-stage-whaaat-pill">
            <span className="tricks-whaaat-label">Whaaat!?</span>
            <span className="tricks-whaaat-meta">Online Free · Physical Cards</span>
            <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

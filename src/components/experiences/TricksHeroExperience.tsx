'use client';

import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import React from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import { resolveCmsMedia } from '@/lib/cms/mediaUrl';
import type { CmsGameDoc } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TricksHeroExperience({
  block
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

  const sentenceBefore = String(block.sentenceBefore || 'I');
  const sentenceHighlight = String(block.sentenceHighlight || 'read');
  const sentenceAfter = String(block.sentenceAfter || 'a book yesterday at the library.');

  const backdrop = resolveCmsMedia(block.backdropImg, undefined, BRAND_ASSETS.classroomBackdrop);
  const situation = resolveCmsMedia(block.situationImg, undefined, BRAND_ASSETS.speakUpSituationCard, 'Speak Up Step Up Situation Card');
  const verb = resolveCmsMedia(block.verbImg, undefined, BRAND_ASSETS.speakUpVerbCard, 'Speak Up Step Up Verb Card');
  const mic = resolveCmsMedia(block.micImg, undefined, BRAND_ASSETS.speakUpMic);
  const mascot = resolveCmsMedia(block.mascotImg, undefined, BRAND_ASSETS.speakUpMascot, 'Student speaking confidently during classroom game play');
  const box = resolveCmsMedia(block.boxImg, undefined, BRAND_ASSETS.speakUpBox, 'Speak Up Step Up physical card game box and category cards');
  const digital = resolveCmsMedia(block.digitalImg, undefined, BRAND_ASSETS.speakUpAppScreens, 'Digital companion round and classroom insights interface');

  return (
    <section className="tricks-hero" aria-labelledby="tricks-hero-heading">
      <div className="tricks-hero-backdrop" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={backdrop.src}
          alt=""
          width={backdrop.width || 1152}
          height={backdrop.height || 864}
          className="tricks-hero-backdrop-img"
        />
      </div>

      <div className="container tricks-hero-grid">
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
          </div>
        </motion.div>

        <motion.div
          className="tricks-hero-stage"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
          aria-label="TRICKS learning games ecosystem visual"
        >
          <motion.div
            className="tricks-stage-cards"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
          >
            <div className="tricks-stage-card-pair">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={situation.src}
                alt={situation.alt || 'Situation Card'}
                width={situation.width || 1080}
                height={situation.height || 1456}
                className="tricks-stage-card tricks-stage-card-left"
              />
              <span className="tricks-stage-plus" aria-hidden="true">
                +
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={verb.src}
                alt={verb.alt || 'Verb Card'}
                width={verb.width || 1080}
                height={verb.height || 1456}
                className="tricks-stage-card tricks-stage-card-right"
              />
            </div>

            <div className="tricks-stage-speech-pill">
              <span className="tricks-stage-sentence">
                {sentenceBefore} <mark>{sentenceHighlight}</mark> {sentenceAfter}
              </span>
              <span className="tricks-stage-mic-badge" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mic.src} alt="" width={mic.width || 1312} height={mic.height || 1199} />
              </span>
            </div>
          </motion.div>

          <div className="tricks-stage-mascot-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mascot.src}
              alt={mascot.alt || 'Student speaking confidently during classroom game play'}
              width={mascot.width || 1312}
              height={mascot.height || 1199}
              fetchPriority="high"
              className="tricks-stage-mascot"
            />
          </div>

          <motion.div
            className="tricks-stage-box-wrap"
            whileHover={{ y: -4 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={box.src}
              alt={box.alt || 'Physical card game box'}
              width={box.width || 1423}
              height={box.height || 1105}
              fetchPriority="high"
              className="tricks-stage-box"
            />
          </motion.div>

          <motion.div
            className="tricks-stage-digital-wrap"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
          >
            <div className="tricks-stage-digital-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={digital.src}
                alt={digital.alt || 'Digital companion interface'}
                width={digital.width || 1600}
                height={digital.height || 1663}
                className="tricks-stage-digital-img"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

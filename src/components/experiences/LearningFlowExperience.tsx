'use client';

import { ChevronRight } from 'lucide-react';
import React from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import { resolveCmsMedia } from '@/lib/cms/mediaUrl';
import { InteractiveCardSurface, RevealBlock } from '../motion/TricksMotion';

interface FlowStage {
  stepLabel: string;
  caption: string;
  visualKey: string;
  stageImg?: unknown;
  stageImgAlt?: string | null;
}

const DEFAULT_STAGES: FlowStage[] = [
  { stepLabel: 'Challenge', caption: 'A real-life situation & verb prompt lands on the table.', visualKey: 'challenge' },
  { stepLabel: 'Play', caption: 'Card types turn grammar choices into joyful strategy.', visualKey: 'play' },
  { stepLabel: 'Interaction', caption: 'Peers listen, score, and prompt together.', visualKey: 'interaction' },
  { stepLabel: 'Expression', caption: 'Learners speak complete sentences aloud.', visualKey: 'expression' },
  { stepLabel: 'Learning', caption: 'Structured milestones turn hesitant talkers into fluent speakers.', visualKey: 'learning' }
];

function StageVisual({ stage }: { stage: FlowStage }) {
  const custom = resolveCmsMedia(stage.stageImg, undefined, '', stage.stageImgAlt || stage.stepLabel);
  if (custom.src) {
    return (
      <div className="tricks-flow-visual">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={custom.src} alt={custom.alt || stage.stepLabel} width={custom.width || 800} height={custom.height || 500} loading="lazy" />
      </div>
    );
  }

  switch (stage.visualKey) {
    case 'challenge':
      return (
        <div className="tricks-flow-visual tricks-flow-visual-cards">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND_ASSETS.speakUpSituationCard} alt="Situation prompt card" width={1080} height={1456} loading="lazy" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND_ASSETS.speakUpVerbCard} alt="Verb prompt card" width={1080} height={1456} loading="lazy" />
        </div>
      );
    case 'play':
      return (
        <div className="tricks-flow-visual">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND_ASSETS.speakUpFourCards} alt="Four card mood and sentence types" width={1774} height={887} loading="lazy" />
        </div>
      );
    case 'interaction':
      return (
        <div className="tricks-flow-visual tricks-flow-visual-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND_ASSETS.classroomActive} alt="Students interacting around game cards" width={1344} height={756} loading="lazy" />
        </div>
      );
    case 'expression':
      return (
        <div className="tricks-flow-visual tricks-flow-visual-voice">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND_ASSETS.speakUpMic} alt="Speaking microphone" width={1312} height={1199} loading="lazy" className="tricks-flow-mic" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND_ASSETS.speakUpWave} alt="" width={2172} height={724} loading="lazy" className="tricks-flow-wave" />
        </div>
      );
    case 'learning':
    default:
      return (
        <div className="tricks-flow-visual">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND_ASSETS.speakUpJourney} alt="Five-Step Speaker Journey" width={2172} height={724} loading="lazy" />
        </div>
      );
  }
}

export function LearningFlowExperience({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const eyebrow = String(block.eyebrow || 'How TRICKS Makes Learning Happen');
  const heading = String(block.heading || 'Challenge → Play → Interaction → Expression → Learning');
  const subheading = String(
    block.subheading || 'Every TRICKS experience connects a clear spark to real student expression inside a natural flow.'
  );
  const rawStages = Array.isArray(block.stages) ? (block.stages as FlowStage[]) : [];
  const stages = rawStages.length > 0 ? rawStages : DEFAULT_STAGES;

  return (
    <section className="tricks-section tricks-flow-section" aria-labelledby="learning-flow-heading">
      <div className="container">
        <RevealBlock className="tricks-section-header">
          <span className="tricks-kicker">{eyebrow}</span>
          <HeadingTag id="learning-flow-heading" className="tricks-h2">
            {heading}
          </HeadingTag>
          <p className="tricks-lead-compact">{subheading}</p>
        </RevealBlock>

        <div className="tricks-flow-rail-wrap">
          <div className="tricks-flow-connector-line" aria-hidden="true" />
          <ol className="tricks-flow-strip">
            {stages.map((stage, idx) => (
              <li key={`${stage.stepLabel}-${idx}`} className="tricks-flow-step">
                <RevealBlock delay={idx * 0.06} y={14}>
                  <InteractiveCardSurface className="tricks-flow-node">
                    <div className="tricks-flow-head">
                      <span className="tricks-flow-index">{String(idx + 1).padStart(2, '0')}</span>
                      <h3 className="tricks-flow-title">{stage.stepLabel}</h3>
                      {idx < stages.length - 1 ? (
                        <ChevronRight size={16} className="tricks-flow-arrow" aria-hidden="true" />
                      ) : null}
                    </div>
                    <StageVisual stage={stage} />
                    <p className="tricks-flow-caption">{stage.caption}</p>
                  </InteractiveCardSurface>
                </RevealBlock>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

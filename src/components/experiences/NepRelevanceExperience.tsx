import { Compass, Handshake, Lightbulb, Smile } from 'lucide-react';
import React from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import { resolveCmsMedia } from '@/lib/cms/mediaUrl';
import { RevealBlock } from '../motion/TricksMotion';

interface NepConcept {
  title: string;
  summary: string;
}

const DEFAULT_CONCEPTS: NepConcept[] = [
  {
    title: 'Experiential Learning',
    summary: 'Learners speak and construct meaning by doing, turning abstract rules into live habits.'
  },
  {
    title: 'Joyful Learning',
    summary: 'Thoughtful challenge and friendly turns remove classroom hesitation and speaking fear.'
  },
  {
    title: 'Collaboration',
    summary: 'Small-group tables encourage peer prompting, active listening, and shared discovery.'
  },
  {
    title: 'Exploration',
    summary: 'Open prompt combinations reward curiosity instead of repetitive rote memorization.'
  }
];

function ConceptIcon({ idx }: { idx: number }) {
  switch (idx) {
    case 1:
      return <Smile size={20} strokeWidth={2} aria-hidden="true" />;
    case 2:
      return <Handshake size={20} strokeWidth={2} aria-hidden="true" />;
    case 3:
      return <Compass size={20} strokeWidth={2} aria-hidden="true" />;
    default:
      return <Lightbulb size={20} strokeWidth={2} aria-hidden="true" />;
  }
}

export function NepRelevanceExperience({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const eyebrow = String(block.eyebrow || 'NEP 2020 & Educational Relevance');
  const heading = String(block.heading || 'Rooted in NEP 2020 and Activity-Based Pedagogy.');
  const subheading = String(
    block.subheading ||
      'Aligned with the experiential philosophy outlined in India’s National Education Policy (NEP 2020) and NCERT’s Toy-Based Pedagogy Handbook.'
  );
  const featured = resolveCmsMedia(
    block.featuredImg,
    block.imageUrl,
    BRAND_ASSETS.nepEducatorsScene,
    'Educators and curriculum leads exploring tactile tabletop learning cards together'
  );
  const overlay = resolveCmsMedia(
    block.overlayImg,
    block.overlayUrl,
    BRAND_ASSETS.speakUpSituationCard,
    ''
  );
  const disclosureNote = String(
    block.disclosureNote ||
      'Pedagogical alignment reference only; TRICKS does not claim government certification, affiliation, or endorsement.'
  );
  const rawConcepts = Array.isArray(block.concepts) ? (block.concepts as NepConcept[]) : [];
  const concepts = rawConcepts.length > 0 ? rawConcepts : DEFAULT_CONCEPTS;

  return (
    <section className="tricks-section tricks-nep-section" aria-labelledby="nep-heading">
      <div className="container tricks-nep-grid">
        <RevealBlock className="tricks-nep-media">
          <div className="tricks-nep-photo-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={featured.src}
              alt={featured.alt || 'Educators exploring tabletop learning cards'}
              width={featured.width || 1344}
              height={featured.height || 756}
              loading="lazy"
              className="tricks-nep-photo"
            />
            {overlay.src ? (
              <div className="tricks-nep-card-overlay" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={overlay.src} alt="" width={overlay.width || 1080} height={overlay.height || 1456} loading="lazy" />
              </div>
            ) : null}
          </div>
          <p className="tricks-nep-disclosure">{disclosureNote}</p>
        </RevealBlock>

        <RevealBlock delay={0.08} className="tricks-nep-editorial">
          <span className="tricks-kicker">{eyebrow}</span>
          <HeadingTag id="nep-heading" className="tricks-h2">
            {heading}
          </HeadingTag>
          <p className="tricks-lead-compact">{subheading}</p>

          <dl className="tricks-nep-pillars">
            {concepts.map((concept, idx) => (
              <div key={concept.title} className="tricks-nep-pillar">
                <dt>
                  <span className="tricks-nep-icon">
                    <ConceptIcon idx={idx} />
                  </span>
                  <span>{concept.title}</span>
                </dt>
                <dd>{concept.summary}</dd>
              </div>
            ))}
          </dl>
        </RevealBlock>
      </div>
    </section>
  );
}

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { sanitizeHref } from '@/lib/security/sanitize';
import { InteractiveCardSurface, RevealBlock } from '../motion/TricksMotion';

interface StakeholderGroup {
  audienceTag: string;
  roles: string;
  headline: string;
  ctaLabel: string;
  ctaHref: string;
}

const DEFAULT_GROUPS: StakeholderGroup[] = [
  {
    audienceTag: 'Decision Makers',
    roles: 'Principals · Directors · University & College Administrations',
    headline: 'Bring engaging learning experiences to your institution.',
    ctaLabel: 'Institutional Overview',
    ctaHref: '/institutions'
  },
  {
    audienceTag: 'Academic Influencers',
    roles: 'HODs · Academic Heads · Curriculum Coordinators',
    headline: 'Connect learning objectives with active experiences.',
    ctaLabel: 'Explore Methodology',
    ctaHref: '/approach'
  },
  {
    audienceTag: 'Implementers',
    roles: 'Teachers · Trainers · Classroom Facilitators',
    headline: 'Make classroom activities easier to conduct and more engaging.',
    ctaLabel: 'Teacher Resources',
    ctaHref: '/resources'
  }
];

export function StakeholdersExperience({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const eyebrow = String(block.eyebrow || 'Built for Real Classrooms');
  const heading = String(
    block.heading || 'Contextual Support for Every Learning Stakeholder — Without Barriers.'
  );
  const subheading = String(
    block.subheading ||
      'Whether you oversee a campus curriculum, facilitate a classroom, or explore games with your family at home, browse freely without forced audience gates.'
  );
  const rawGroups = Array.isArray(block.groups) ? (block.groups as StakeholderGroup[]) : [];
  const groups = rawGroups.length > 0 ? rawGroups : DEFAULT_GROUPS;

  return (
    <section className="tricks-section tricks-stakeholders-section" aria-labelledby="stakeholders-heading">
      <div className="container">
        <RevealBlock className="tricks-section-header tricks-split-header">
          <div>
            <span className="tricks-kicker">{eyebrow}</span>
            <HeadingTag id="stakeholders-heading" className="tricks-h2">
              {heading}
            </HeadingTag>
          </div>
          <p className="tricks-lead-compact">{subheading}</p>
        </RevealBlock>

        <div className="tricks-stakeholders-grid">
          {groups.map((g, idx) => (
            <RevealBlock key={`${g.audienceTag}-${idx}`} delay={idx * 0.06}>
              <InteractiveCardSurface className={`tricks-stakeholder-panel is-tier-${idx + 1}`}>
                <div className="tricks-stakeholder-top">
                  <span className="tricks-stakeholder-tag">{g.audienceTag}</span>
                  <p className="tricks-stakeholder-roles">{g.roles}</p>
                </div>
                <h3 className="tricks-stakeholder-headline">{g.headline}</h3>
                <Link href={sanitizeHref(g.ctaHref, '/institutions')} className="tricks-inline-link">
                  <span>{g.ctaLabel}</span>
                  <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </InteractiveCardSurface>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}

import { ArrowRight, Building2, Users } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import { resolveCmsMedia } from '@/lib/cms/mediaUrl';
import { sanitizeHref } from '@/lib/security/sanitize';
import { RevealBlock } from '../motion/TricksMotion';

export function DualConversionExperience({ block }: { block: Record<string, unknown> }) {
  const instEyebrow = String(block.institutionEyebrow || 'For Schools, Colleges & Institutions');
  const instHeading = String(block.institutionHeading || 'Bring TRICKS Learning Kits to Your Campus.');
  const instBody = String(
    block.institutionBody ||
      'Structured classroom game kits, teacher orientation resources, and tailored live institutional demonstrations.'
  );
  const instLabel = String(block.institutionCtaLabel || 'Book an Institutional Demo');
  const instHref = sanitizeHref(String(block.institutionCtaHref || '/book-a-demo'), '/book-a-demo');
  const instMedia = resolveCmsMedia(block.instImg, undefined, BRAND_ASSETS.speakUpBox);

  const indEyebrow = String(block.individualEyebrow || 'For Individuals & Families');
  const indHeading = String(block.individualHeading || 'Play Online or Explore Home Editions.');
  const indBody = String(
    block.individualBody ||
      'Try free online game experiences and discover physical card editions designed for confident everyday communication.'
  );
  const indLabel = String(block.individualCtaLabel || 'Explore Our Games');
  const indHref = sanitizeHref(String(block.individualCtaHref || '/games'), '/games');
  const indMedia = resolveCmsMedia(block.indImg, undefined, BRAND_ASSETS.speakUpFourCards);

  return (
    <section className="tricks-section tricks-conversion-section" aria-label="Institutional demo and individual game paths">
      <div className="container tricks-conversion-grid">
        <RevealBlock>
          <div className="tricks-conv-panel tricks-conv-institutions">
            <div className="tricks-conv-copy">
              <span className="tricks-conv-badge is-dark-badge">
                <Building2 size={14} aria-hidden="true" />
                <span>{instEyebrow}</span>
              </span>
              <h2 className="tricks-conv-h2">{instHeading}</h2>
              <p className="tricks-conv-body">{instBody}</p>
              <Link href={instHref} className="tricks-btn tricks-btn-yellow">
                <span>{instLabel}</span>
                <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>
            <div className="tricks-conv-visual" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={instMedia.src} alt="" width={instMedia.width || 1423} height={instMedia.height || 1105} loading="lazy" />
            </div>
          </div>
        </RevealBlock>

        <RevealBlock delay={0.08}>
          <div className="tricks-conv-panel tricks-conv-individuals">
            <div className="tricks-conv-copy">
              <span className="tricks-conv-badge is-light-badge">
                <Users size={14} aria-hidden="true" />
                <span>{indEyebrow}</span>
              </span>
              <h2 className="tricks-conv-h2">{indHeading}</h2>
              <p className="tricks-conv-body">{indBody}</p>
              <div className="tricks-conv-actions">
                <Link href={indHref} className="tricks-btn tricks-btn-primary">
                  <span>{indLabel}</span>
                  <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="tricks-conv-visual tricks-conv-cards-visual" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={indMedia.src} alt="" width={indMedia.width || 1774} height={indMedia.height || 887} loading="lazy" />
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { resolveCmsMedia } from '@/lib/cms/mediaUrl';
import { sanitizeHref } from '@/lib/security/sanitize';
import { InteractiveCardSurface, RevealBlock } from './motion/TricksMotion';

export function CardsGridSection({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const eyebrow = block.eyebrow ? String(block.eyebrow) : '';
  const heading = String(block.heading || '');
  const subheading = block.subheading ? String(block.subheading) : '';
  const columns = String(block.columns || '3');
  const cards = (block.cards as Array<Record<string, unknown>>) || [];

  return (
    <section className="tricks-section tricks-universal-section">
      <div className="container">
        <RevealBlock className="tricks-section-header">
          {eyebrow ? <span className="tricks-kicker">{eyebrow}</span> : null}
          {heading ? <HeadingTag className="tricks-h2">{heading}</HeadingTag> : null}
          {subheading ? <p className="tricks-lead-compact" style={{ marginTop: 10 }}>{subheading}</p> : null}
        </RevealBlock>

        <div className={`tricks-u-grid cols-${columns}`}>
          {cards.map((card, i) => {
            const media = resolveCmsMedia(card.img, card.imgUrl, '', String(card.imgAlt || card.title || ''));
            return (
              <RevealBlock key={`${String(card.title)}-${i}`} delay={Math.min(i * 0.05, 0.25)}>
                <InteractiveCardSurface className="tricks-u-card">
                  {media.src ? (
                    <div className="tricks-u-card-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={media.src} alt={media.alt || String(card.title || '')} width={media.width || 800} height={media.height || 520} loading="lazy" />
                    </div>
                  ) : null}
                  <div className="tricks-u-card-body">
                    {card.badge ? <span className="tricks-stakeholder-tag">{String(card.badge)}</span> : null}
                    <h3 className="tricks-u-card-title">{String(card.title || '')}</h3>
                    <p className="tricks-u-card-desc">{String(card.description || '')}</p>
                    {card.linkLabel && card.linkHref ? (
                      <Link href={sanitizeHref(String(card.linkHref), '/')} className="tricks-inline-link">
                        <span>{String(card.linkLabel)}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </InteractiveCardSurface>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function GalleryShowcaseSection({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const eyebrow = block.eyebrow ? String(block.eyebrow) : '';
  const heading = String(block.heading || '');
  const subheading = block.subheading ? String(block.subheading) : '';
  const columns = String(block.columns || '3');
  const items = (block.items as Array<Record<string, unknown>>) || [];

  return (
    <section className="tricks-section tricks-universal-section">
      <div className="container">
        <RevealBlock className="tricks-section-header">
          {eyebrow ? <span className="tricks-kicker">{eyebrow}</span> : null}
          {heading ? <HeadingTag className="tricks-h2">{heading}</HeadingTag> : null}
          {subheading ? <p className="tricks-lead-compact" style={{ marginTop: 10 }}>{subheading}</p> : null}
        </RevealBlock>

        <div className={`tricks-u-grid cols-${columns}`}>
          {items.map((item, i) => {
            const media = resolveCmsMedia(item.img, item.imgUrl, '', String(item.alt || ''));
            if (!media.src) return null;
            return (
              <figure key={`${media.src}-${i}`} className="tricks-u-figure">
                <div className="tricks-u-figure-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={media.src} alt={media.alt || 'Gallery image'} width={media.width || 900} height={media.height || 620} loading="lazy" />
                </div>
                {item.caption ? <figcaption className="tricks-u-caption">{String(item.caption)}</figcaption> : null}
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ComparisonTableSection({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const eyebrow = block.eyebrow ? String(block.eyebrow) : '';
  const heading = String(block.heading || '');
  const subheading = block.subheading ? String(block.subheading) : '';
  const headers = (block.headers as Array<{ label: string }>) || [];
  const rows = (block.rows as Array<{ cells?: Array<{ value: string }> }>) || [];

  return (
    <section className="tricks-section tricks-universal-section">
      <div className="container">
        <RevealBlock className="tricks-section-header">
          {eyebrow ? <span className="tricks-kicker">{eyebrow}</span> : null}
          {heading ? <HeadingTag className="tricks-h2">{heading}</HeadingTag> : null}
          {subheading ? <p className="tricks-lead-compact" style={{ marginTop: 10 }}>{subheading}</p> : null}
        </RevealBlock>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {headers.map((h, i) => (
                  <th key={i}>{h.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {(row.cells || []).map((cell, cIdx) => (
                    <td key={cIdx}>{cIdx === 0 ? <strong>{cell.value}</strong> : cell.value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function AccordionSection({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const eyebrow = block.eyebrow ? String(block.eyebrow) : '';
  const heading = String(block.heading || '');
  const subheading = block.subheading ? String(block.subheading) : '';
  const items = (block.items as Array<{ title: string; body: string }>) || [];

  return (
    <section className="tricks-section tricks-universal-section">
      <div className="container" style={{ maxWidth: 880 }}>
        <RevealBlock className="tricks-section-header">
          {eyebrow ? <span className="tricks-kicker">{eyebrow}</span> : null}
          {heading ? <HeadingTag className="tricks-h2">{heading}</HeadingTag> : null}
          {subheading ? <p className="tricks-lead-compact" style={{ marginTop: 10 }}>{subheading}</p> : null}
        </RevealBlock>

        <div className="faq-list">
          {items.map((item, i) => (
            <details key={`${item.title}-${i}`} className="faq-item">
              <summary>{item.title}</summary>
              <div className="faq-answer">
                <p>{item.body}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MetricsGridSection({
  block,
  asH1 = false
}: {
  block: Record<string, unknown>;
  asH1?: boolean;
}) {
  const HeadingTag = asH1 ? 'h1' : 'h2';
  const eyebrow = block.eyebrow ? String(block.eyebrow) : '';
  const heading = String(block.heading || '');
  const subheading = block.subheading ? String(block.subheading) : '';
  const items = (block.items as Array<{ value: string; label: string; note?: string }>) || [];

  return (
    <section className="tricks-section tricks-universal-section">
      <div className="container">
        <RevealBlock className="tricks-section-header">
          {eyebrow ? <span className="tricks-kicker">{eyebrow}</span> : null}
          {heading ? <HeadingTag className="tricks-h2">{heading}</HeadingTag> : null}
          {subheading ? <p className="tricks-lead-compact" style={{ marginTop: 10 }}>{subheading}</p> : null}
        </RevealBlock>

        <div className="tricks-u-grid cols-4">
          {items.map((item, i) => (
            <div key={`${item.label}-${i}`} className="tricks-metric-card">
              <span className="tricks-metric-value">{item.value}</span>
              <span className="tricks-metric-label">{item.label}</span>
              {item.note ? <span className="tricks-metric-note">{item.note}</span> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

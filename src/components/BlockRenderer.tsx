import Link from 'next/link';
import React from 'react';
import { ASSET_DIMENSIONS } from '@/design-system/assetCatalog';
import { formatIstDate, isOfferActive, type OfferRecord, toEmbedVideoInfo } from '@/lib/cms/offers';
import type { CmsGameDoc, CmsSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';
import { DualConversionExperience } from './experiences/DualConversionExperience';
import { FormatEcosystemExperience } from './experiences/FormatEcosystemExperience';
import { GamesPortfolioExperience } from './experiences/GamesPortfolioExperience';
import { LearningFlowExperience } from './experiences/LearningFlowExperience';
import { NepRelevanceExperience } from './experiences/NepRelevanceExperience';
import { PassiveToActiveExperience } from './experiences/PassiveToActiveExperience';
import { StakeholdersExperience } from './experiences/StakeholdersExperience';
import { TricksHeroExperience } from './experiences/TricksHeroExperience';
import { EnquiryForm } from './EnquiryForm';
import { HeroShowcase } from './HeroShowcase';
import { ObfuscatedEmail } from './ObfuscatedEmail';
import { ResourceDownloadLink } from './ResourceDownloadLink';
import { RichTextRenderer } from './RichTextRenderer';
import {
  AccordionSection,
  CardsGridSection,
  ComparisonTableSection,
  GalleryShowcaseSection,
  MetricsGridSection
} from './UniversalBlocks';
import { VideoEmbedPlayer } from './VideoEmbedPlayer';

interface FaqItem {
  id: string;
  question: string;
  answer: unknown;
  category?: string;
}

interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  institution: string;
  photo?: { url?: string; alt?: string } | null;
}

interface ResourceItem {
  id: string;
  title: string;
  description: string;
  resourceType: string;
  version?: string;
  publishedDate?: string;
  file?: { url?: string; supabaseUrl?: string; filename?: string } | null;
  fallbackUrl?: string;
  downloadFilename?: string;
  fileSizeLabel?: string;
  videoUrl?: string;
}

interface BlockRendererProps {
  blocks: Array<Record<string, unknown>>;
  settings: CmsSiteSettings | null;
  games?: CmsGameDoc[];
  faqs?: FaqItem[];
  testimonials?: TestimonialItem[];
  resources?: ResourceItem[];
  sourcePath?: string;
  initialFormError?: string;
}

const KNOWN_DIMENSIONS = ASSET_DIMENSIONS;

function mediaMeta(uploadObj: unknown, fallback?: unknown): { src: string; width?: number; height?: number } {
  if (uploadObj && typeof uploadObj === 'object') {
    const obj = uploadObj as { supabaseUrl?: string; url?: string; width?: number; height?: number };
    const src = obj.supabaseUrl || obj.url || '';
    if (src) {
      const dims = KNOWN_DIMENSIONS[src];
      return { src, width: obj.width || dims?.width, height: obj.height || dims?.height };
    }
  }
  const src = typeof fallback === 'string' ? fallback : '';
  const dims = KNOWN_DIMENSIONS[src];
  return { src, width: dims?.width, height: dims?.height };
}

export function BlockRenderer({
  blocks,
  settings,
  games = [],
  faqs = [],
  testimonials = [],
  resources = [],
  sourcePath = '/',
  initialFormError
}: BlockRendererProps) {
  const hasHero = blocks.some(b => b.blockType === 'hero' || b.blockType === 'tricksHero');

  return (
    <>
      {blocks.map((block, index) => {
        const type = String(block.blockType || '');
        const key = `${type}-${String(block.id || index)}`;
        const useH1 = !hasHero && index === 0;
        const styleCfg = (block.sectionStyle || {}) as {
          anchorId?: string;
          bgTheme?: string;
          padding?: string;
          hideSection?: boolean;
        };
        if (styleCfg.hideSection) return null;

        const renderBlock = (): React.ReactNode => {
          switch (type) {
          case 'tricksHero':
            return <TricksHeroExperience block={block} games={games} />;

          case 'passiveToActive':
            return <PassiveToActiveExperience block={block} asH1={useH1} />;

          case 'learningFlow':
            return <LearningFlowExperience block={block} asH1={useH1} />;

          case 'gamesPortfolio':
            return <GamesPortfolioExperience block={block} games={games} />;

          case 'formatEcosystem':
            return <FormatEcosystemExperience block={block} games={games} />;

          case 'nepRelevance':
            return <NepRelevanceExperience block={block} asH1={useH1} />;

          case 'stakeholders':
            return <StakeholdersExperience block={block} asH1={useH1} />;

          case 'dualConversion':
            return <DualConversionExperience block={block} />;

          case 'cardsGrid':
            return <CardsGridSection block={block} asH1={useH1} />;

          case 'galleryShowcase':
            return <GalleryShowcaseSection block={block} asH1={useH1} />;

          case 'comparisonTable':
            return <ComparisonTableSection block={block} asH1={useH1} />;

          case 'accordion':
            return <AccordionSection block={block} asH1={useH1} />;

          case 'metricsGrid':
            return <MetricsGridSection block={block} asH1={useH1} />;

          case 'hero': {
            const pImg = mediaMeta(block.primaryImage, block.primaryImageFallbackUrl);
            const sImg = mediaMeta(block.secondaryImage, block.secondaryImageFallbackUrl);
            const cImg = mediaMeta(block.showcaseCardsImage, block.showcaseCardsImageFallbackUrl);
            return <HeroShowcase key={key} block={block} primaryImage={pImg} secondaryImage={sImg} cardsImage={cImg} />;
          }

          case 'statsStrip': {
            const stats = (block.stats as Array<{ value: string; label: string }>) || [];
            return (
              <section key={key} className="band-brown">
                <div className="container stats-grid">
                  {stats.map((st, i) => (
                    <div key={i} className="stat-item">
                      <span className="stat-num">{st.value}</span>
                      <span className="stat-label">{st.label}</span>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          case 'video': {
            const info = toEmbedVideoInfo(String(block.videoUrl || ''));
            if (!info) return null; // WEB-6: hide cleanly if no valid video URL is set
            const poster = mediaMeta(block.posterImage, block.posterFallbackUrl);
            return (
              <section key={key} className="section">
                <div className="container">
                  {block.heading ? <h2 className="h2" style={{ marginBottom: 20 }}>{String(block.heading)}</h2> : null}
                  <VideoEmbedPlayer
                    kind={info.kind}
                    src={info.kind === 'youtube' ? info.embedUrl : info.src}
                    title={String(block.heading || 'Speak Up Step Up demo video')}
                    poster={poster.src || undefined}
                  />
                  {block.caption ? <p className="muted" style={{ marginTop: 12 }}>{String(block.caption)}</p> : null}
                  {block.transcript ? (
                    <details className="transcript-box">
                      <summary>Read video transcript</summary>
                      <p>{String(block.transcript)}</p>
                    </details>
                  ) : null}
                </div>
              </section>
            );
          }

          case 'richText': {
            const bg = String(block.background || 'white');
            const bgClass = bg === 'cream' ? 'band-cream' : bg === 'stone' ? 'band-stone' : bg === 'dark' ? 'band-dark' : '';
            const HeadingTag = useH1 ? 'h1' : 'h2';
            return (
              <section key={key} className={`section ${bgClass}`}>
                <div className="container" style={{ maxWidth: 860 }}>
                  {block.heading ? <HeadingTag className="h2" style={{ marginBottom: 16 }}>{String(block.heading)}</HeadingTag> : null}
                  <RichTextRenderer content={block.content} />
                </div>
              </section>
            );
          }

          case 'imageText': {
            const theme = String(block.theme || 'light');
            const bandClass = theme === 'dark' ? 'band-dark' : theme === 'cream' ? 'band-cream' : '';
            const img = mediaMeta(block.image, block.imageFallbackUrl);
            const paragraphs = (block.paragraphs as Array<{ text: string }>) || [];
            const bullets = (block.bullets as Array<{ text: string }>) || [];
            const imageRight = block.imagePosition === 'right';
            return (
              <section key={key} className={`section ${bandClass}`}>
                <div className={`container split-grid ${imageRight ? 'reverse-cols' : ''}`}>
                  {img.src ? (
                    <div className="split-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.src} alt={String(block.imageAlt || '')} width={img.width} height={img.height} loading="lazy" className="rounded-img" />
                    </div>
                  ) : null}
                  <div className="split-body">
                    {block.eyebrow ? <p className="eyebrow">{String(block.eyebrow)}</p> : null}
                    <h2 className="h2">{String(block.heading || '')}</h2>
                    {paragraphs.map((p, i) => (
                      <p key={i} className="body-p">
                        {p.text}
                      </p>
                    ))}
                    {bullets.length ? (
                      <ul className="bullet-list">
                        {bullets.map((b, i) => (
                          <li key={i}>{b.text}</li>
                        ))}
                      </ul>
                    ) : null}
                    {block.ctaLabel && block.ctaHref ? (
                      <div>
                        {/^https?:\/\//i.test(String(block.ctaHref)) ? (
                          <a
                            href={sanitizeHref(String(block.ctaHref), '/book-a-demo')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary"
                          >
                            {String(block.ctaLabel)}
                          </a>
                        ) : (
                          <Link href={sanitizeHref(String(block.ctaHref), '/book-a-demo')} className="btn-primary">
                            {String(block.ctaLabel)}
                          </Link>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>
              </section>
            );
          }

          case 'tenseShowcase': {
            const intros = (block.introParagraphs as Array<{ text: string }>) || [];
            const tenses =
              (block.tenses as Array<{
                number: string;
                name: string;
                time: string;
                aspect: string;
                symbolDescription: string;
                formula: string;
                example: string;
              }>) || [];
            return (
              <section key={key} className="section">
                <div className="container stack-lg">
                  <div style={{ maxWidth: 820 }}>
                    <h2 className="h2">{String(block.heading || '')}</h2>
                    {intros.map((p, i) => (
                      <p key={i} className="body-p" style={{ marginTop: 12 }}>
                        {p.text}
                      </p>
                    ))}
                  </div>
                  {(() => {
                    const chartMedia = mediaMeta(block.chartImg, block.chartImageUrl);
                    return chartMedia.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={chartMedia.src}
                        alt={String(block.chartImageAlt || '')}
                        width={chartMedia.width}
                        height={chartMedia.height}
                        className="bordered-img"
                        loading="lazy"
                      />
                    ) : null;
                  })()}
                  {/* WEB-5: Accessible HTML table equivalent for the 7-tense chart */}
                  <div className="table-scroll">
                    <table className="data-table" aria-label="Seven tenses and modal verbs on one time line">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Tense / Mood</th>
                          <th>Time</th>
                          <th>Aspect</th>
                          <th>Symbol</th>
                          <th>Formula</th>
                          <th>Example</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tenses.map((t, i) => (
                          <tr key={i}>
                            <td><strong>{t.number}</strong></td>
                            <td><strong>{t.name}</strong></td>
                            <td>{t.time}</td>
                            <td>{t.aspect}</td>
                            <td>{t.symbolDescription}</td>
                            <td>{t.formula}</td>
                            <td>{t.example}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="split-grid">
                    <div className="split-body">
                      <h3 className="h3">{String(block.symbolsHeading || '')}</h3>
                      <p className="body-p">{String(block.symbolsBody || '')}</p>
                    </div>
                    {(() => {
                      const symMedia = mediaMeta(block.symbolsImg, block.symbolsImageUrl);
                      return symMedia.src ? (
                        <div className="split-media">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={symMedia.src}
                            alt={String(block.symbolsImageAlt || '')}
                            width={symMedia.width}
                            height={symMedia.height}
                            className="bordered-img"
                            loading="lazy"
                          />
                        </div>
                      ) : null;
                    })()}
                  </div>
                </div>
              </section>
            );
          }

          case 'howTurnWorks': {
            const steps = (block.steps as Array<{ title: string; description: string }>) || [];
            return (
              <section key={key} className="section band-cream">
                <div className="container stack-lg">
                  <div>
                    <h2 className="h2">{String(block.heading || '')}</h2>
                    {block.subtitle ? <p className="body-p">{String(block.subtitle)}</p> : null}
                  </div>
                  {(() => {
                    const diaMedia = mediaMeta(block.diagramImg, block.diagramImageUrl);
                    return diaMedia.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={diaMedia.src}
                        alt={String(block.diagramImageAlt || '')}
                        width={diaMedia.width}
                        height={diaMedia.height}
                        loading="lazy"
                      />
                    ) : null;
                  })()}
                  <div className="cards-grid">
                    {steps.map((s, i) => (
                      <div key={i} className="card-box">
                        <h3 className="h4">{s.title}</h3>
                        <p className="muted-p">{s.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case 'scoringTable': {
            const rows = (block.rows as Array<{ criterion: string; points: number }>) || [];
            const total = rows.reduce((sum, r) => sum + (Number(r.points) || 0), 0);
            return (
              <section key={key} className="section band-cream" style={{ paddingTop: 0 }}>
                <div className="container">
                  <div className="scoring-panel">
                    <div className="scoring-list">
                      <h3 className="h3">{String(block.heading || '')}</h3>
                      {rows.map((r, i) => (
                        <div key={i} className="scoring-row">
                          <span>{r.criterion}</span>
                          <strong>{r.points}</strong>
                        </div>
                      ))}
                      <div className="scoring-row scoring-total">
                        <span>Total</span>
                        <span>{total}</span>
                      </div>
                    </div>
                    <div className="scoring-callout">
                      <h3 className="h4">{String(block.calloutTitle || '')}</h3>
                      <p className="muted-p">{String(block.calloutBody || '')}</p>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          case 'cardsShowcase': {
            const situations = (block.situations as Array<{ name: string }>) || [];
            const sentenceTypes = (block.sentenceTypes as Array<{ title: string; example: string }>) || [];
            const verbSets =
              (block.verbSets as Array<{ setNumber: string; theme: string; examples: string; highlight?: boolean }>) || [];
            return (
              <section key={key} className="section">
                <div className="container stack-xl">
                  <div className="split-grid">
                    {(() => {
                      const sitMedia = mediaMeta(block.situationsImg, block.situationsImageUrl);
                      return sitMedia.src ? (
                        <div className="split-media">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={sitMedia.src}
                            alt={String(block.situationsImageAlt || '')}
                            width={sitMedia.width}
                            height={sitMedia.height}
                            loading="lazy"
                          />
                        </div>
                      ) : null;
                    })()}
                    <div className="split-body">
                      <h2 className="h2">{String(block.situationsHeading || '')}</h2>
                      <p className="body-p">{String(block.situationsBody || '')}</p>
                      <div className="pill-wrap">
                        {situations.map((s, i) => (
                          <span key={i} className="situation-pill">
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="stack-md">
                    <h3 className="h3">{String(block.sentenceTypesHeading || '')}</h3>
                    {(() => {
                      const stMedia = mediaMeta(block.sentenceTypesImg, block.sentenceTypesImageUrl);
                      return stMedia.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={stMedia.src}
                          alt={String(block.sentenceTypesImageAlt || '')}
                          width={stMedia.width}
                          height={stMedia.height}
                          loading="lazy"
                        />
                      ) : null;
                    })()}
                    <div className="cards-grid-4">
                      {sentenceTypes.map((st, i) => (
                        <div key={i} className="card-box">
                          <strong>{st.title}</strong>
                          <span className="muted-p">{st.example}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="stack-md">
                    <h2 className="h2">{String(block.verbsHeading || '')}</h2>
                    <p className="body-p" style={{ maxWidth: 820 }}>{String(block.verbsBody || '')}</p>
                    {(() => {
                      const vMedia = mediaMeta(block.verbsImg, block.verbsImageUrl);
                      return vMedia.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={vMedia.src}
                          alt={String(block.verbsImageAlt || '')}
                          width={vMedia.width}
                          height={vMedia.height}
                          loading="lazy"
                        />
                      ) : null;
                    })()}
                    <div className="table-scroll">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Set</th>
                            <th>Theme</th>
                            <th>Examples</th>
                          </tr>
                        </thead>
                        <tbody>
                          {verbSets.map((vs, i) => (
                            <tr key={i} style={vs.highlight ? { background: '#FFF6D6' } : undefined}>
                              <td>{vs.setNumber}</td>
                              <td>{vs.theme}</td>
                              <td>{vs.examples}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          case 'stepsProgression': {
            const levels =
              (block.levels as Array<{
                number: number;
                name: string;
                motto: string;
                color: string;
                heightPx: number;
                detail: string;
                canDoStatement?: string;
              }>) || [];
            return (
              <section key={key} className="section band-stone">
                <div className="container stack-lg">
                  <div style={{ maxWidth: 820 }}>
                    <h2 className="h2">{String(block.heading || '')}</h2>
                    <p className="body-p" style={{ marginTop: 8 }}>{String(block.subtitle || '')}</p>
                  </div>
                  <div className="steps-staircase">
                    {levels.map(lv => (
                      <div
                        key={lv.number}
                        className="step-card"
                        style={{ minHeight: lv.heightPx, borderTop: `8px solid ${lv.color}` }}
                      >
                        <span className="step-num" style={{ color: lv.color }}>
                          STEP {lv.number}
                        </span>
                        <span className="step-name">{lv.name}</span>
                        <span className="step-motto" style={{ color: lv.color }}>
                          “{lv.motto}”
                        </span>
                        <span className="step-detail">{lv.detail}</span>
                      </div>
                    ))}
                  </div>
                  <div className="split-grid">
                    <div className="split-body">
                      <h3 className="h3">{String(block.certificateHeading || '')}</h3>
                      <p className="body-p">{String(block.certificateBody || '')}</p>
                      <details className="transcript-box">
                        <summary>Certificate details for each step</summary>
                        <ul className="bullet-list" style={{ marginTop: 8, fontSize: 15 }}>
                          {levels.map(lv => (
                            <li key={lv.number}>
                              <strong>Step {lv.number}: {lv.name}</strong> (“{lv.motto}”) — colour {lv.color}, date, certificate number, Trainer &amp; Institution signatures.
                            </li>
                          ))}
                        </ul>
                      </details>
                    </div>
                    {(() => {
                      const certMedia = mediaMeta(block.certificateImg, block.certificateImageUrl);
                      return certMedia.src ? (
                        <div className="split-media">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={certMedia.src}
                            alt={String(block.certificateImageAlt || '')}
                            width={certMedia.width}
                            height={certMedia.height}
                            className="rounded-img"
                            loading="lazy"
                          />
                        </div>
                      ) : null;
                    })()}
                  </div>
                </div>
              </section>
            );
          }

          case 'featureGrid': {
            const bg = String(block.background || 'white');
            const bgClass = bg === 'cream' ? 'band-cream' : bg === 'stone' ? 'band-stone' : '';
            const variant = String(block.styleVariant || 'bordered');
            const items = (block.items as Array<{ title: string; description: string }>) || [];
            return (
              <section key={key} className={`section ${bgClass}`}>
                <div className="container stack-lg">
                  <div>
                    <h2 className="h2">{String(block.heading || '')}</h2>
                    {block.subtitle ? <p className="body-p">{String(block.subtitle)}</p> : null}
                  </div>
                  <div className="cards-grid">
                    {items.map((item, i) => (
                      <div key={i} className={variant === 'accentLeft' ? 'kit-card' : 'card-box'}>
                        <h3 className="h4">{item.title}</h3>
                        <p className="muted-p">{item.description}</p>
                      </div>
                    ))}
                  </div>
                  {block.ctaCardHeading ? (
                    <div className="dark-cta-box">
                      {block.ctaCardEyebrow ? <p className="eyebrow-gold">{String(block.ctaCardEyebrow)}</p> : null}
                      <h3 className="h3" style={{ color: '#FFFFFF' }}>{String(block.ctaCardHeading)}</h3>
                      {block.ctaCardBody ? <p style={{ color: '#E8E3DA', margin: 0 }}>{String(block.ctaCardBody)}</p> : null}
                      {block.ctaCardButtonLabel && block.ctaCardButtonHref ? (
                        <div>
                          <Link href={sanitizeHref(String(block.ctaCardButtonHref), '/book-a-demo')} className="btn-primary">
                            {String(block.ctaCardButtonLabel)}
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </section>
            );
          }

          case 'offerBanner': {
            const offer = block.offer as OfferRecord | null;
            if (!offer || typeof offer !== 'object' || !isOfferActive(offer)) return null; // WEB-7 auto-expiry
            const includeForm = Boolean(block.includeInlineSignupForm);
            if (!includeForm) {
              return (
                <section key={key} className="section band-brown">
                  <div className="container split-grid">
                    <div className="split-body">
                      {offer.eyebrow ? <p className="eyebrow-gold">{offer.eyebrow}</p> : null}
                      <h2 className="h2" style={{ color: '#FFFFFF' }}>{offer.title}</h2>
                      <p style={{ color: '#F3E9DC', fontSize: 18, lineHeight: 1.6, margin: 0 }}>
                        {offer.text} (Offer valid until <strong>{formatIstDate(offer.endsAtIst)}</strong>)
                      </p>
                      {offer.linkUrl ? (
                        <div>
                          <Link href={sanitizeHref(offer.linkUrl, '/book-a-demo')} className="btn-primary">
                            {offer.linkLabel || 'Book a free demo'}
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </section>
              );
            }

            const phone = settings?.contactPhone || '+91 88600 50157';
            const whatsapp = (settings?.whatsappNumber || '918860050157').replace(/\D/g, '');
            const prefill = encodeURIComponent(
              settings?.whatsappPrefill || 'Hi, I’d like to know more about Speak Up Step Up'
            );

            return (
              <section key={key} className="section band-brown">
                <div className="container offer-demo-grid">
                  <div className="offer-demo-copy">
                    {offer.eyebrow ? <span className="offer-badge">{offer.eyebrow}</span> : null}
                    <h2 className="h2" style={{ color: '#FFFFFF' }}>{offer.title}</h2>
                    <p className="offer-lead">{offer.text}</p>

                    <div className="offer-meta-card">
                      <p className="offer-meta-row">
                        <strong>Offer validity:</strong> Until {formatIstDate(offer.endsAtIst)}
                      </p>
                      {settings?.enquirySuccessSla ? (
                        <p className="offer-meta-row">
                          <strong>Next step:</strong> {settings.enquirySuccessSla}
                        </p>
                      ) : null}
                      {settings?.regionsServed ? (
                        <p className="offer-meta-row">
                          <strong>Regions:</strong> {settings.regionsServed}
                        </p>
                      ) : null}
                    </div>

                    <div className="offer-direct-actions">
                      <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="btn-brown-outline">
                        Call {phone}
                      </a>
                      <a
                        href={`https://wa.me/${whatsapp}?text=${prefill}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-brown-outline"
                      >
                        WhatsApp team
                      </a>
                    </div>
                  </div>

                  <div className="offer-demo-form-wrap">
                    <EnquiryForm
                      formType="demo"
                      heading="Book a demo or sign up"
                      subheading="Required fields take under 60 seconds."
                      consentNoticeVersion={settings?.consentNoticeVersion || '2026-12-07'}
                      consentNoticeText={settings?.consentNoticeText || undefined}
                      sourcePage={sourcePath}
                      formsConfig={settings?.formsConfig}
                    />
                  </div>
                </div>
              </section>
            );
          }

          case 'ctaBanner': {
            const variant = String(block.variant || 'gold');
            const href = sanitizeHref(String(block.buttonHref || '/book-a-demo'), '/book-a-demo');
            const dl = String(block.downloadName || '');
            return (
              <section key={key} className="section" style={{ paddingTop: 24 }}>
                <div className="container">
                  <div className={`cta-banner cta-banner-${variant}`}>
                    <div style={{ flex: '1 1 420px' }}>
                      <h2 className="h2" style={{ color: variant === 'gold' ? '#1F1A17' : '#FFFFFF' }}>
                        {String(block.heading || '')}
                      </h2>
                      <p style={{ margin: '8px 0 0', fontSize: 17, lineHeight: 1.6 }}>
                        {String(block.body || '')}
                      </p>
                    </div>
                    {dl ? (
                      <ResourceDownloadLink href={href} downloadName={dl} className={variant === 'gold' ? 'btn-dark' : 'btn-primary'}>
                        {String(block.buttonLabel || 'Download')}
                      </ResourceDownloadLink>
                    ) : (
                      <Link href={href} className={variant === 'gold' ? 'btn-dark' : 'btn-primary'}>
                        {String(block.buttonLabel || 'Book a free demo')}
                      </Link>
                    )}
                  </div>
                </div>
              </section>
            );
          }

          case 'faqList': {
            const filterSlug = String(block.pageFilter || '');
            const filtered = filterSlug ? faqs : faqs;
            if (!filtered.length) return null;
            return (
              <section key={key} className="section band-cream">
                <div className="container stack-md" style={{ maxWidth: 880 }}>
                  <h2 className="h2">{String(block.heading || 'Frequently asked questions')}</h2>
                  <div className="faq-list">
                    {filtered.map(item => (
                      <details key={item.id} className="faq-item">
                        <summary>{item.question}</summary>
                        <div className="faq-answer">
                          <RichTextRenderer content={item.answer} />
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case 'testimonials': {
            if (!testimonials.length) return null;
            return (
              <section key={key} className="section">
                <div className="container stack-lg">
                  <div>
                    <h2 className="h2">{String(block.heading || 'From educators')}</h2>
                    {block.subtitle ? <p className="body-p">{String(block.subtitle)}</p> : null}
                  </div>
                  <div className="cards-grid">
                    {testimonials.map(t => (
                      <blockquote key={t.id} className="card-box" style={{ margin: 0 }}>
                        <p className="body-p">“{t.quote}”</p>
                        <footer>
                          <strong>{t.name}</strong>
                          <div className="muted-p">
                            {t.role}, {t.institution}
                          </div>
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case 'resourceList': {
            const HeadingTag = useH1 ? 'h1' : 'h2';
            return (
              <section key={key} className="section">
                <div className="container stack-lg">
                  <div>
                    <HeadingTag className="h2">{String(block.heading || 'Resources & User Guide')}</HeadingTag>
                    {block.subtitle ? <p className="body-p">{String(block.subtitle)}</p> : null}
                  </div>
                  <div className="cards-grid">
                    {resources.map(res => {
                      const fileHref = sanitizeHref(res.file?.supabaseUrl || res.file?.url || res.fallbackUrl, '#');
                      const videoHref = sanitizeHref(res.videoUrl, '#');
                      const dlName = res.downloadFilename || res.file?.filename || 'resource.pdf';
                      const metaParts = [res.version, res.publishedDate, res.fileSizeLabel].filter(Boolean);
                      return (
                        <div key={res.id} className="card-box">
                          <span className="eyebrow">{res.resourceType.toUpperCase()}</span>
                          <h3 className="h4">{res.title}</h3>
                          <p className="muted-p">{res.description}</p>
                          {metaParts.length > 0 ? (
                            <p className="muted-p" style={{ fontSize: 13 }}>
                              {metaParts.join(' · ')}
                            </p>
                          ) : null}
                          {res.resourceType === 'video' && res.videoUrl ? (
                            <Link href={videoHref} className="btn-outline" target="_blank" rel="noopener noreferrer">
                              Watch video
                            </Link>
                          ) : (
                            <ResourceDownloadLink href={fileHref} downloadName={dlName} className="btn-primary">
                              Download PDF
                            </ResourceDownloadLink>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          }

          case 'formBlock': {
            const formType = String(block.formType || 'demo') as 'demo' | 'general' | 'game_waitlist';
            return (
              <section key={key} className="section band-stone">
                <div className="container" style={{ maxWidth: 820 }}>
                  <EnquiryForm
                    formType={formType}
                    heading={String(block.heading || '')}
                    subheading={block.subheading ? String(block.subheading) : undefined}
                    submitLabel={block.submitLabel ? String(block.submitLabel) : undefined}
                    consentNoticeVersion={settings?.consentNoticeVersion || '2026-12-07'}
                    consentNoticeText={settings?.consentNoticeText || undefined}
                    initialError={initialFormError}
                    sourcePage={sourcePath}
                    asH1={useH1}
                    formsConfig={settings?.formsConfig}
                  />
                </div>
              </section>
            );
          }

          case 'contactCard': {
            const phone = settings?.contactPhone || '+91 88600 50157';
            const whatsapp = (settings?.whatsappNumber || '918860050157').replace(/\D/g, '');
            const prefill = encodeURIComponent(
              settings?.whatsappPrefill || 'Hi, I’d like to know more about Speak Up Step Up'
            );
            const email = settings?.contactEmail || 'hello@speakupstepup.com';
            const HeadingTag = useH1 ? 'h1' : 'h2';
            return (
              <section key={key} className="section">
                <div className="container split-grid">
                  <div className="split-body">
                    <HeadingTag className="h2">{String(block.heading || 'Talk to us')}</HeadingTag>
                    <p className="body-p">{block.body ? String(block.body) : settings?.regionsServed}</p>
                  </div>
                  <div className="split-body contact-details">
                    <strong>{settings?.contactPersonTitle || 'Speak Up Step Up Team'}</strong>
                    <span>
                      Phone: <a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a>
                    </span>
                    <span>
                      WhatsApp:{' '}
                      <a href={`https://wa.me/${whatsapp}?text=${prefill}`} target="_blank" rel="noopener noreferrer">
                        Chat with us
                      </a>
                    </span>
                    <span>
                      Email: <ObfuscatedEmail email={email} />
                    </span>
                    {settings?.linkedinUrl ? (
                      <span>
                        LinkedIn:{' '}
                        <a href={sanitizeHref(settings.linkedinUrl, 'https://linkedin.com')} target="_blank" rel="noopener noreferrer">
                          speakupstepup
                        </a>
                      </span>
                    ) : null}
                    {settings?.locationText ? <span className="muted-p">{settings.locationText}</span> : null}
                  </div>
                </div>
              </section>
            );
          }

          default:
            return null;
          }
        };

        const rendered = renderBlock();
        if (!rendered) return null;

        const hasCustomWrap =
          Boolean(styleCfg.anchorId?.trim()) ||
          (styleCfg.bgTheme && styleCfg.bgTheme !== 'inherit') ||
          (styleCfg.padding && styleCfg.padding !== 'default');

        if (!hasCustomWrap) {
          return <React.Fragment key={key}>{rendered}</React.Fragment>;
        }

        const wrapClasses = [
          'cms-block-wrap',
          styleCfg.bgTheme && styleCfg.bgTheme !== 'inherit' ? `cms-bg-${styleCfg.bgTheme}` : '',
          styleCfg.padding && styleCfg.padding !== 'default' ? `cms-pad-${styleCfg.padding}` : ''
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <div key={key} id={styleCfg.anchorId?.trim() || undefined} className={wrapClasses || undefined}>
            {rendered}
          </div>
        );
      })}
    </>
  );
}

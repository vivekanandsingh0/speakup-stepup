import type { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';
import { BlockRenderer } from '@/components/BlockRenderer';
import { getFaqs, getPageBySlug, getResources, getSiteSettings, getTestimonials } from '@/lib/cms/queries';
import { buildPageMetadata, buildVideoObjectJsonLd } from '@/lib/cms/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams
}: {
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const isPreview = sp?.preview === '1';
  const [page, settings] = await Promise.all([getPageBySlug('home', isPreview), getSiteSettings()]);
  return buildPageMetadata(page, settings, '/', isPreview);
}

export default async function HomePage({
  searchParams
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const isPreview = sp?.preview === '1';

  const [page, settings, faqs, testimonials, resources] = await Promise.all([
    getPageBySlug('home', isPreview),
    getSiteSettings(),
    getFaqs('home'),
    getTestimonials(),
    getResources()
  ]);

  if (!page) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 className="hero-h1">Speak Up Step Up</h1>
          <p className="lead" style={{ marginTop: 16 }}>
            The CMS database is not seeded yet. Configure <code>DATABASE_URI</code> and run{' '}
            <code>npm run seed</code>, or sign in at <Link href="/admin">/admin</Link>.
          </p>
          <div className="cta-row" style={{ marginTop: 24 }}>
            <Link href="/admin" className="btn-primary">
              Open CMS Admin
            </Link>
            <a href="/game.html" className="btn-outline">
              Play offline game
            </a>
          </div>
        </div>
      </section>
    );
  }

  const videoSchemas = buildVideoObjectJsonLd(page.blocks, settings);

  return (
    <>
      {isPreview && (
        <div role="status" className="preview-banner">
          Draft Preview Mode (noindex) — viewing unpublished CMS changes.{' '}
          <Link href="/">Exit preview</Link>
        </div>
      )}
      <BlockRenderer
        blocks={page.blocks || []}
        settings={settings}
        faqs={faqs}
        testimonials={testimonials}
        resources={resources}
        sourcePath="/"
      />
      {videoSchemas.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(videoSchemas.length === 1 ? videoSchemas[0] : videoSchemas)
          }}
        />
      )}
    </>
  );
}

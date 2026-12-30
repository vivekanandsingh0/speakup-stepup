import type { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';
import { BlockRenderer } from '@/components/BlockRenderer';
import { DualConversionExperience } from '@/components/experiences/DualConversionExperience';
import { GamesPortfolioExperience } from '@/components/experiences/GamesPortfolioExperience';
import { getFaqs, getPageBySlug, getPublishedGames, getResources, getSiteSettings, getTestimonials } from '@/lib/cms/queries';
import { buildBreadcrumbJsonLd, buildGamesCatalogJsonLd, buildPageMetadata } from '@/lib/cms/seo';
import { safeJsonLd } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPageBySlug('games'), getSiteSettings()]);
  if (page) return buildPageMetadata(page, settings, 'games');
  return {
    title: 'Our Games — TRICKS',
    description:
      'Explore interactive learning games created by TRICKS — including Speak Up Step Up and Whaaat!? across Physical, Hybrid, and Online formats.',
    alternates: { canonical: '/games' }
  };
}

export default async function GamesHubPage() {
  const [page, games, faqs, testimonials, resources, settings] = await Promise.all([
    getPageBySlug('games'),
    getPublishedGames(),
    getFaqs('games'),
    getTestimonials(),
    getResources(),
    getSiteSettings()
  ]);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Our Games', path: '/games' }
  ];

  return (
    <>
      <nav aria-label="Breadcrumb" className="container breadcrumbs">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <span aria-hidden="true">/</span>{' '}
            <span aria-current="page">Our Games</span>
          </li>
        </ol>
      </nav>

      <section className="tricks-page-hero">
        <div className="container">
          <span className="tricks-kicker">TRICKS Game Portfolio</span>
          <h1 className="tricks-h2" style={{ maxWidth: '20ch', marginBottom: '16px' }}>
            {page?.title || 'Thoughtfully Designed Learning Games.'}
          </h1>
          <p className="tricks-lead-compact" style={{ maxWidth: '58ch' }}>
            {page?.meta?.description ||
              'Each TRICKS experience keeps its own distinct gameplay identity while uniting active participation, classroom usability, and lasting confidence.'}
          </p>
        </div>
      </section>

      <GamesPortfolioExperience
        block={{
          eyebrow: 'Active Catalog',
          heading: 'Every Game Built Around Real Participation.',
          subheading:
            'Explore how each title blends physical tactile play, hybrid possibilities, and online accessibility.'
        }}
        games={games}
      />

      {page?.blocks?.length ? (
        <BlockRenderer
          blocks={page.blocks}
          faqs={faqs}
          testimonials={testimonials}
          resources={resources}
          games={games}
          settings={settings}
        />
      ) : (
        <DualConversionExperience block={{}} />
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd([buildBreadcrumbJsonLd(breadcrumbs), buildGamesCatalogJsonLd(games, settings)])
        }}
      />
    </>
  );
}

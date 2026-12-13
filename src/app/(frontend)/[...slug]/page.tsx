import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import React from 'react';
import { BlockRenderer } from '@/components/BlockRenderer';
import { isAuthorizedPreview } from '@/lib/cms/preview';
import {
  getFaqs,
  getPageBySlug,
  getPublishedGames,
  getRedirectForPath,
  getResources,
  getSiteSettings,
  getTestimonials
} from '@/lib/cms/queries';
import { buildBreadcrumbJsonLd, buildPageMetadata, buildVideoObjectJsonLd } from '@/lib/cms/seo';
import { safeJsonLd, sanitizeHref } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

type PageProps = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ preview?: string; error?: string }>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const [{ slug }, sp, reqHeaders] = await Promise.all([params, searchParams, headers()]);
  const pathSlug = slug.join('/');
  const isPreview = await isAuthorizedPreview(sp?.preview, pathSlug, reqHeaders);
  const [page, settings] = await Promise.all([getPageBySlug(pathSlug, isPreview), getSiteSettings()]);
  return buildPageMetadata(page, settings, pathSlug, isPreview);
}

export default async function CmsPage({ params, searchParams }: PageProps) {
  const [{ slug }, sp, reqHeaders] = await Promise.all([params, searchParams, headers()]);
  const pathSlug = slug.join('/');
  const pathname = `/${pathSlug}`;
  const isPreview = await isAuthorizedPreview(sp?.preview, pathSlug, reqHeaders);

  const [page, settings, games, faqs, testimonials, resources] = await Promise.all([
    getPageBySlug(pathSlug, isPreview),
    getSiteSettings(),
    getPublishedGames(),
    getFaqs(pathSlug),
    getTestimonials(),
    getResources()
  ]);

  if (!page) {
    const redir = await getRedirectForPath(pathname);
    if (redir) {
      const safeTarget = sanitizeHref(redir.to, '/');
      if (redir.status === 301) permanentRedirect(safeTarget);
      else redirect(safeTarget);
    }
    notFound();
  }

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: page.title, path: pathname }
  ];

  const faqSchema =
    faqs.length && (page.blocks || []).some(b => b.blockType === 'faqList')
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map(f => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: typeof f.answer === 'string' ? f.answer : f.question
            }
          }))
        }
      : null;

  const videoSchemas = buildVideoObjectJsonLd(page.blocks, settings);
  const schemas = [
    buildBreadcrumbJsonLd(breadcrumbs),
    ...(faqSchema ? [faqSchema] : []),
    ...videoSchemas
  ];

  return (
    <>
      {isPreview && (
        <div role="status" className="preview-banner">
          Draft Preview Mode (noindex) — viewing unpublished CMS changes.{' '}
          <Link href={pathname}>Exit preview</Link>
        </div>
      )}
      <nav aria-label="Breadcrumb" className="container breadcrumbs">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{page.title}</li>
        </ol>
      </nav>

      <BlockRenderer
        blocks={page.blocks || []}
        settings={settings}
        games={games}
        faqs={faqs}
        testimonials={testimonials}
        resources={resources}
        sourcePath={pathname}
        initialFormError={sp?.error}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(schemas.length === 1 ? schemas[0] : schemas)
        }}
      />
    </>
  );
}

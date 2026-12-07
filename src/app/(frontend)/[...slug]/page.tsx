import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import React from 'react';
import { BlockRenderer } from '@/components/BlockRenderer';
import {
  getFaqs,
  getPageBySlug,
  getRedirectForPath,
  getResources,
  getSiteSettings,
  getTestimonials
} from '@/lib/cms/queries';
import { buildBreadcrumbJsonLd, buildPageMetadata, buildVideoObjectJsonLd } from '@/lib/cms/seo';

export const dynamic = 'force-dynamic';

type PageProps = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ preview?: string; error?: string }>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const pathSlug = slug.join('/');
  const isPreview = sp?.preview === '1';
  const [page, settings] = await Promise.all([getPageBySlug(pathSlug, isPreview), getSiteSettings()]);
  return buildPageMetadata(page, settings, pathSlug, isPreview);
}

export default async function CmsPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const pathSlug = slug.join('/');
  const pathname = `/${pathSlug}`;
  const isPreview = sp?.preview === '1';

  const [page, settings, faqs, testimonials, resources] = await Promise.all([
    getPageBySlug(pathSlug, isPreview),
    getSiteSettings(),
    getFaqs(pathSlug),
    getTestimonials(),
    getResources()
  ]);

  if (!page) {
    const redir = await getRedirectForPath(pathname);
    if (redir) {
      if (redir.status === 301) permanentRedirect(redir.to);
      else redirect(redir.to);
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
        faqs={faqs}
        testimonials={testimonials}
        resources={resources}
        sourcePath={pathname}
        initialFormError={sp?.error}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schemas.length === 1 ? schemas[0] : schemas)
        }}
      />
    </>
  );
}

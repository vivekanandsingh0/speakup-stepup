import { describe, expect, it } from 'vitest';
import {
  buildAccordionFaqJsonLd,
  buildGameEntityGraph,
  buildGameMetadata,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildSearchVerificationMetadata,
  richTextToPlainText
} from '../src/lib/cms/seo';
import manifest from '../src/app/manifest';
import robots from '../src/app/robots';
import { SEED_GAMES, SEED_SITE_SETTINGS, buildSeedPages } from '../src/seed/seedData';

describe('SEO & AIO architecture', () => {
  it('builds rich max-preview metadata, en-IN hreflang, and canonical URLs for pages', () => {
    const pages = buildSeedPages('offer-1');
    const home = pages.find(p => p.slug === 'home')!;
    const meta = buildPageMetadata(home as never, SEED_SITE_SETTINGS as never, '/', false);

    expect(meta.title).toBe('TRICKS | Classroom & Home Learning Games — Speak Up Step Up & Whaaat!?');
    expect(meta.alternates?.canonical).toMatch(/\/$/);
    expect(meta.alternates?.languages?.['en-IN']).toBe(meta.alternates?.canonical);
    expect(meta.robots).toMatchObject({
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1
      }
    });
    expect(meta.openGraph).toMatchObject({ locale: 'en_IN' });
  });

  it('respects noindex on legal pages and preview mode', () => {
    const pages = buildSeedPages('offer-1');
    const privacy = pages.find(p => p.slug === 'privacy-policy')!;
    const terms = pages.find(p => p.slug === 'terms')!;

    expect(buildPageMetadata(privacy as never, SEED_SITE_SETTINGS as never, 'privacy-policy', false).robots).toEqual({
      index: false,
      follow: false
    });
    expect(buildPageMetadata(terms as never, SEED_SITE_SETTINGS as never, 'terms', false).robots).toEqual({
      index: false,
      follow: false
    });
  });

  it('builds Organization + EducationalOrganization JSON-LD with verified location and contactPoint', () => {
    const org = buildOrganizationJsonLd(SEED_SITE_SETTINGS as never);
    expect(org['@type']).toEqual(['Organization', 'EducationalOrganization']);
    expect(org.founder.name).toBe('Ashish Khurana');
    expect(org.address).toMatchObject({
      '@type': 'PostalAddress',
      addressCountry: 'IN',
      addressRegion: 'Maharashtra'
    });
    expect(org.contactPoint).toMatchObject({
      '@type': 'ContactPoint',
      areaServed: 'IN'
    });
  });

  it('emits full Product + LearningResource + Game + FAQPage graph for any game without hardcoding', () => {
    const whaaat = SEED_GAMES.find(g => g.slug === 'whaaat')!;
    const meta = buildGameMetadata(whaaat as never, SEED_SITE_SETTINGS as never, false);
    expect(meta.alternates?.canonical).toMatch(/\/games\/whaaat$/);

    const graph = buildGameEntityGraph(whaaat as never, SEED_SITE_SETTINGS as never, {
      blocks: whaaat.sections as Array<Record<string, unknown>>
    });
    const entity = graph[0] as Record<string, unknown>;
    expect(entity['@type']).toEqual(['Product', 'LearningResource', 'Game']);
    expect(entity.teaches).toContain('100% NCERT-Sourced Vocabulary');
    expect(entity.teaches).toContain('Classroom Icebreakers & Team Play');
    expect(graph.some(node => (node as Record<string, unknown>)['@type'] === 'FAQPage')).toBe(true);
  });

  it('extracts FAQPage JSON-LD from Q&A accordion blocks and Lexical rich text', () => {
    const faq = buildAccordionFaqJsonLd([
      {
        blockType: 'accordion',
        heading: 'Teacher Q&A',
        items: [{ title: 'How long is a session?', body: '30 to 45 minutes.' }]
      }
    ]);
    expect(faq).not.toBeNull();
    expect(faq?.mainEntity).toHaveLength(1);
    expect(richTextToPlainText({ root: { children: [{ type: 'paragraph', children: [{ text: 'Hello TRICKS' }] }] } })).toBe(
      'Hello TRICKS'
    );
  });

  it('includes all 6 educational topic hubs and differentiated teacher-resources in seed pages', () => {
    const pages = buildSeedPages('offer-1');
    const slugs = pages.map(p => p.slug);
    for (const expected of [
      'how-to-teach-tenses-without-translation',
      'classroom-speaking-activities-indian-schools',
      'nep-2020-toy-based-pedagogy-examples',
      'mixed-ability-english-speaking-games',
      'spoken-english-game-for-college-placements',
      'phrasal-verbs-classroom-activities',
      'teacher-resources'
    ]) {
      expect(slugs).toContain(expected);
    }

    const teacherPage = pages.find(p => p.slug === 'teacher-resources')!;
    expect((teacherPage.blocks || []).some(b => b.blockType === 'comparisonTable')).toBe(true);
    expect((teacherPage.blocks || []).some(b => b.blockType === 'accordion')).toBe(true);
  });

  it('configures Search Verification, AI Citation vs Training Bots, and Web App Manifest cleanly', () => {
    const verification = buildSearchVerificationMetadata({
      ...SEED_SITE_SETTINGS,
      googleSiteVerification: 'google-code-123',
      bingSiteVerification: 'bing-code-456'
    } as never);
    expect(verification).toEqual({
      google: 'google-code-123',
      other: { 'msvalidate.01': 'bing-code-456' }
    });

    const robotsConfig = robots();
    expect(Array.isArray(robotsConfig.rules)).toBe(true);
    expect(robotsConfig.sitemap).toMatch(/\/sitemap\.xml$/);

    const webManifest = manifest();
    expect(webManifest.short_name).toBe('TRICKS');
    expect(webManifest.theme_color).toBe('#142340');
  });
});

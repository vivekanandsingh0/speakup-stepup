import { NextResponse } from 'next/server';
import { getAllPublishedPages, getPublishedGames, getResources, getSiteSettings } from '@/lib/cms/queries';
import { getBaseUrl } from '@/lib/cms/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = getBaseUrl();
  const [settings, games, pages, resources] = await Promise.all([
    getSiteSettings(),
    getPublishedGames(),
    getAllPublishedPages(),
    getResources()
  ]);

  const siteName = settings?.siteName || 'TRICKS';
  const tagline = settings?.tagline || 'Crafting Confident Communicators.';

  const lines: string[] = [
    `# ${siteName}`,
    '',
    `> ${tagline} ${settings?.defaultSeoDescription || ''}`.trim(),
    '',
    `Canonical URL: ${baseUrl}/`,
    `Full AI Knowledge Feed: ${baseUrl}/llms-full.txt`,
    `Contact: ${settings?.contactPhone || '+91 88600 50157'} | ${settings?.contactEmail || 'hello@speakupstepup.com'}`,
    '',
    '## Learning Games Portfolio',
    ...games
      .filter(g => !g.noindex)
      .map(g => {
        const formats = (g.formats || []).map(f => f.availabilityLabel).join(', ');
        return `- [${g.title}](${baseUrl}/games/${g.slug}): ${g.shortSummary}${formats ? ` (Formats: ${formats})` : ''}`;
      }),
    '',
    '## Core Pages',
    ...pages
      .filter(p => !p.noindex && !p.slug.startsWith('games/'))
      .map(p => `- [${p.title}](${baseUrl}${p.slug === 'home' ? '/' : `/${p.slug}`}): ${p.meta?.description || p.title}`),
    '',
    '## Official Guides & Resources',
    ...resources.map(r => {
      const href = r.file?.supabaseUrl || r.file?.url || r.fallbackUrl || `${baseUrl}/resources`;
      const absHref = href.startsWith('http') ? href : `${baseUrl}${href}`;
      return `- [${r.title}](${absHref}): ${r.description}`;
    })
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
    }
  });
}

import { NextResponse } from 'next/server';
import { getAllPublishedPages, getFaqs, getPublishedGames, getResources, getSiteSettings } from '@/lib/cms/queries';
import { getBaseUrl, richTextToPlainText } from '@/lib/cms/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = getBaseUrl();
  const [settings, games, pages, faqs, resources] = await Promise.all([
    getSiteSettings(),
    getPublishedGames(),
    getAllPublishedPages(),
    getFaqs(),
    getResources()
  ]);

  const lines: string[] = [
    `# ${settings?.siteName || 'TRICKS'} — Complete Machine-Readable Knowledge Index`,
    '',
    `Tagline: ${settings?.tagline || 'Crafting Confident Communicators.'}`,
    `Studio & Regions: ${settings?.regionsServed || 'India'} (${settings?.locationText || 'Igatpuri, Nashik, Maharashtra'})`,
    `Website: ${baseUrl}/`,
    `Contact: ${settings?.contactEmail || 'hello@speakupstepup.com'} | ${settings?.contactPhone || '+91 88600 50157'}`,
    '',
    '---',
    '',
    '## Published Games',
    ''
  ];

  for (const game of games) {
    if (game.noindex) continue;
    lines.push(`### ${game.title}`);
    lines.push(`- URL: ${baseUrl}/games/${game.slug}`);
    lines.push(`- Tagline: ${game.tagline}`);
    lines.push(`- Summary: ${game.shortSummary}`);
    if (game.learningDomain?.length) {
      lines.push(`- Skills Taught: ${game.learningDomain.map(d => d.skill).join(', ')}`);
    }
    if (game.typicalAgeRange) lines.push(`- Age Range: ${game.typicalAgeRange}`);
    if (game.playerCountLabel) lines.push(`- Players: ${game.playerCountLabel}`);
    if (game.sessionDurationLabel) lines.push(`- Session Duration: ${game.sessionDurationLabel}`);
    if (game.targetAudiences?.length) lines.push(`- Target Audiences: ${game.targetAudiences.join(', ')}`);
    if (game.formats?.length) {
      lines.push('- Formats:');
      for (const f of game.formats) {
        lines.push(`  - ${f.availabilityLabel}: ${f.description}`);
      }
    }
    if (game.highlights?.length) {
      lines.push('- Highlights:');
      for (const h of game.highlights) {
        lines.push(`  - ${h.title}: ${h.description}`);
      }
    }
    if (game.answerCapsules?.length) {
      lines.push('- Key Questions & Answers:');
      for (const c of game.answerCapsules) {
        lines.push(`  - Q: ${c.question}`);
        lines.push(`    A: ${c.answer}`);
      }
    }
    lines.push('');
  }

  lines.push('---', '', '## Frequently Asked Questions', '');
  for (const faq of faqs) {
    const answerText = richTextToPlainText(faq.answer);
    if (!answerText) continue;
    lines.push(`- **${faq.question}** ${answerText}`);
  }

  lines.push('', '---', '', '## Official Resources & Guides', '');
  for (const res of resources) {
    const href = res.file?.supabaseUrl || res.file?.url || res.fallbackUrl || `${baseUrl}/resources`;
    const absHref = href.startsWith('http') ? href : `${baseUrl}${href}`;
    lines.push(`- [${res.title}](${absHref}): ${res.description}`);
  }

  lines.push('', '---', '', '## Published Website Routes', '');
  for (const page of pages) {
    if (page.noindex) continue;
    const url = page.slug === 'home' ? `${baseUrl}/` : `${baseUrl}/${page.slug}`;
    lines.push(`- ${url} — ${page.title}${page.meta?.description ? `: ${page.meta.description}` : ''}`);
  }

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
    }
  });
}

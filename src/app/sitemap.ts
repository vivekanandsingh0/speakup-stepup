import type { MetadataRoute } from 'next';
import { getAllPublishedPages, getPublishedGames } from '@/lib/cms/queries';
import { getBaseUrl } from '@/lib/cms/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const [pages, games] = await Promise.all([getAllPublishedPages(), getPublishedGames()]);

  const pageEntries: MetadataRoute.Sitemap = pages
    .filter(p => !p.noindex)
    .map(p => ({
      url: p.slug === 'home' ? `${baseUrl}/` : `${baseUrl}/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date()
    }));

  const existingUrls = new Set(pageEntries.map(e => e.url));
  const gameEntries: MetadataRoute.Sitemap = [];

  if (!existingUrls.has(`${baseUrl}/games`)) {
    gameEntries.push({ url: `${baseUrl}/games`, lastModified: new Date() });
  }

  for (const game of games) {
    const url = `${baseUrl}/games/${game.slug}`;
    if (!existingUrls.has(url)) {
      gameEntries.push({
        url,
        lastModified: new Date()
      });
    }
  }

  return [...pageEntries, ...gameEntries];
}

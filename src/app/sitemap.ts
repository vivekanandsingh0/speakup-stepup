import type { MetadataRoute } from 'next';
import { getAllPublishedPages, getPublishedGames } from '@/lib/cms/queries';
import { getBaseUrl } from '@/lib/cms/seo';

export const dynamic = 'force-dynamic';

function pagePriority(slug: string): { priority: number; changeFrequency: 'weekly' | 'monthly' } {
  if (slug === 'home') return { priority: 1.0, changeFrequency: 'weekly' };
  if (slug === 'games' || slug === 'institutions' || slug === 'book-a-demo') {
    return { priority: 0.9, changeFrequency: 'weekly' };
  }
  if (
    slug.startsWith('games/') ||
    slug === 'nep-2020' ||
    slug === 'approach' ||
    slug === 'teacher-resources' ||
    slug === 'resources'
  ) {
    return { priority: 0.85, changeFrequency: 'weekly' };
  }
  return { priority: 0.75, changeFrequency: 'monthly' };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const [pages, games] = await Promise.all([getAllPublishedPages(), getPublishedGames()]);

  const toAbs = (src: string) => (src.startsWith('http') ? src : `${baseUrl}${src}`);

  const pageEntries: MetadataRoute.Sitemap = pages
    .filter(p => !p.noindex && p.slug !== 'book-a-demo/thank-you')
    .map(p => {
      const { priority, changeFrequency } = pagePriority(p.slug);
      return {
        url: p.slug === 'home' ? `${baseUrl}/` : `${baseUrl}/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency,
        priority
      };
    });

  const pageUrlSet = new Set(pageEntries.map(e => e.url));
  const gameEntries: MetadataRoute.Sitemap = [];

  if (!pageUrlSet.has(`${baseUrl}/games`)) {
    gameEntries.push({
      url: `${baseUrl}/games`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9
    });
  }

  for (const game of games) {
    if (game.noindex) continue;
    const url = `${baseUrl}/games/${game.slug}`;
    const rawImgs = [
      game.packagingImage?.supabaseUrl || game.packagingImage?.url || game.packagingFallbackUrl,
      game.showcaseImage?.supabaseUrl || game.showcaseImage?.url || game.showcaseFallbackUrl,
      ...(game.gallery || []).map(g => g.image?.supabaseUrl || g.image?.url || g.fallbackUrl)
    ].filter((x): x is string => Boolean(x && x.trim()));

    const images = Array.from(new Set(rawImgs.map(toAbs)));

    // Replace existing page entry if /games/[slug] also has a Page record so image & real game updatedAt attach cleanly
    const existingIdx = pageEntries.findIndex(e => e.url === url);
    const entry: MetadataRoute.Sitemap[number] = {
      url,
      lastModified: game.updatedAt ? new Date(game.updatedAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
      ...(images.length > 0 ? { images } : {})
    };

    if (existingIdx >= 0) {
      pageEntries[existingIdx] = entry;
    } else {
      gameEntries.push(entry);
    }
  }

  // Include standalone offline game entry point
  if (!pageUrlSet.has(`${baseUrl}/game.html`)) {
    gameEntries.push({
      url: `${baseUrl}/game.html`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8
    });
  }

  return [...pageEntries, ...gameEntries];
}

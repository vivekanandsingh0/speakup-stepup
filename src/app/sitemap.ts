import type { MetadataRoute } from 'next';
import { getAllPublishedPages } from '@/lib/cms/queries';
import { getBaseUrl } from '@/lib/cms/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const pages = await getAllPublishedPages();

  return pages
    .filter(p => !p.noindex)
    .map(p => ({
      url: p.slug === 'home' ? `${baseUrl}/` : `${baseUrl}/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date()
    }));
}

import type { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/cms/seo';

export default function robots(): MetadataRoute.Robots {
  const isStaging = process.env.IS_STAGING === 'true';
  if (isStaging) {
    return {
      rules: { userAgent: '*', disallow: '/' }
    };
  }
  const baseUrl = getBaseUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api', '/book-a-demo/thank-you']
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`
  };
}

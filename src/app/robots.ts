import type { MetadataRoute } from 'next';
import { getBaseUrl } from '../lib/cms/seo';

export default function robots(): MetadataRoute.Robots {
  const isStaging = process.env.IS_STAGING === 'true';
  if (isStaging) {
    return {
      rules: { userAgent: '*', disallow: '/' }
    };
  }
  const baseUrl = getBaseUrl();
  const blockedPrivatePaths = ['/admin', '/api', '/book-a-demo/thank-you'];

  return {
    rules: [
      {
        userAgent: [
          '*',
          'Googlebot',
          'Bingbot',
          'Applebot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'PerplexityBot',
          'Claude-SearchBot',
          'Claude-User'
        ],
        allow: '/',
        disallow: blockedPrivatePaths
      },
      {
        // Disallow pure base-model training / scraping crawlers while allowing search & citation engines above
        userAgent: [
          'GPTBot',
          'Google-Extended',
          'CCBot',
          'ClaudeBot',
          'Applebot-Extended',
          'Bytespider',
          'meta-externalagent',
          'anthropic-ai',
          'Omgilibot'
        ],
        disallow: '/'
      }
    ],
    host: baseUrl,
    sitemap: `${baseUrl}/sitemap.xml`
  };
}

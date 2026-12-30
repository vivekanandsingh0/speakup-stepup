/**
 * Non-blocking IndexNow notification helper for instant Bing & AI Search re-indexing
 * whenever CMS pages, games, FAQs, or resources are published/updated.
 */

export async function submitIndexNowUrls(paths: string[]): Promise<void> {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key || paths.length === 0) return;
  if (process.env.IS_STAGING === 'true' || process.env.NODE_ENV !== 'production') return;

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://speakupstepup.com').replace(/\/+$/, '');
  let host: string;
  try {
    host = new URL(baseUrl).host;
  } catch {
    return;
  }

  const urlList = Array.from(
    new Set(
      paths.map(p => {
        if (/^https?:\/\//i.test(p)) return p;
        return `${baseUrl}${p.startsWith('/') ? p : `/${p}`}`;
      })
    )
  ).slice(0, 50);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      signal: controller.signal,
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${baseUrl}/indexnow-key.txt`,
        urlList
      })
    });
    clearTimeout(timeout);
  } catch (err) {
    console.warn('[indexnow] ping skipped/failed:', err instanceof Error ? err.message : String(err));
  }
}

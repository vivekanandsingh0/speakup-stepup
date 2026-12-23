import { ASSET_DIMENSIONS } from '@/design-system/assetCatalog';

export interface ResolvedMedia {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
}

/**
 * Resolves a Payload Media upload object (`supabaseUrl` CDN or local `url`),
 * falling back to explicit CMS fallback string or bundled default URL.
 */
export function resolveCmsMedia(
  uploadObj: unknown,
  fallbackUrl?: unknown,
  defaultUrl = '',
  defaultAlt = ''
): ResolvedMedia {
  if (uploadObj && typeof uploadObj === 'object') {
    const obj = uploadObj as {
      supabaseUrl?: string | null;
      url?: string | null;
      alt?: string | null;
      width?: number | null;
      height?: number | null;
    };
    const src = obj.supabaseUrl || obj.url || '';
    if (src) {
      const dims = ASSET_DIMENSIONS[src];
      return {
        src,
        alt: obj.alt || defaultAlt,
        width: obj.width || dims?.width,
        height: obj.height || dims?.height
      };
    }
  }

  const fallback = typeof fallbackUrl === 'string' && fallbackUrl.trim() ? fallbackUrl.trim() : '';
  const finalSrc = fallback || defaultUrl;
  const dims = ASSET_DIMENSIONS[finalSrc];
  return {
    src: finalSrc,
    alt: defaultAlt,
    width: dims?.width,
    height: dims?.height
  };
}

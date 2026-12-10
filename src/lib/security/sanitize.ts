/**
 * Escapes characters inside serialized JSON-LD so CMS strings can never break out
 * of a `<script type="application/ld+json">` tag (prevents stored XSS).
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Validates href values from CMS fields against an explicit safe scheme allowlist.
 * Blocks `javascript:`, `data:`, `vbscript:`, and protocol-relative `//` open redirects.
 */
export function sanitizeHref(rawUrl: string | null | undefined, fallback = '#'): string {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('#')) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Validates enquiry reference query params (`?ref=SUSU-2026-000001`).
 */
export function sanitizeRefParam(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().toUpperCase();
  return /^[A-Z0-9-]{4,32}$/.test(trimmed) ? trimmed : null;
}

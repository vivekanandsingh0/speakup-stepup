import crypto from 'node:crypto';

function getPreviewSigningKey(): string {
  return process.env.PAYLOAD_SECRET || 'dev-only-secret-change-in-production';
}

function signPreviewPayload(slug: string, expiresAtMs: number): string {
  const payload = `${slug}:${expiresAtMs}`;
  return crypto.createHmac('sha256', getPreviewSigningKey()).update(payload).digest('base64url');
}

/**
 * Generates an expiring signed preview token (`<expiresAtMs>.<hmac>`) for CMS-3.
 */
export function createSignedPreviewToken(slug: string, ttlMs = 60 * 60 * 1000): string {
  const expiresAtMs = Date.now() + ttlMs;
  const sig = signPreviewPayload(slug, expiresAtMs);
  return `${expiresAtMs}.${sig}`;
}

export function verifySignedPreviewToken(token: string | undefined, slug: string): boolean {
  if (!token || typeof token !== 'string') return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;

  const expStr = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expMs = Number(expStr);
  if (!Number.isFinite(expMs) || expMs < Date.now() || !sig) return false;

  const expected = signPreviewPayload(slug, expMs);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

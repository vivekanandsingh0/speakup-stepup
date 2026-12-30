const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_WINDOW = 5;

const ipBuckets = new Map<string, number[]>();
const authBuckets = new Map<string, number[]>();

function consumeRateLimitBucket(
  buckets: Map<string, number[]>,
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number } {
  const safeKey = key || 'unknown';
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (buckets.get(safeKey) || []).filter(ts => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    buckets.set(safeKey, timestamps);
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  buckets.set(safeKey, timestamps);

  // Prevent unbounded growth in long-lived processes
  if (buckets.size > 5000) {
    for (const [k, list] of buckets.entries()) {
      if (list.every(ts => ts <= cutoff)) buckets.delete(k);
    }
  }

  return { allowed: true, remaining: maxRequests - timestamps.length };
}

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  return consumeRateLimitBucket(ipBuckets, ip, MAX_REQUESTS_PER_WINDOW, WINDOW_MS);
}

export function checkAuthRateLimit(
  key: string,
  maxAttempts = 5,
  windowMs = 15 * 60 * 1000
): { allowed: boolean; remaining: number } {
  return consumeRateLimitBucket(authBuckets, key, maxAttempts, windowMs);
}

export async function verifyTurnstileToken(token: string, remoteIp: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Turnstile not configured in environment
  if (!token) return false;

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      remoteip: remoteIp
    });
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) {
      console.warn('[turnstile] siteverify HTTP error:', res.status);
      return false;
    }
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (data.success !== true) {
      console.warn('[turnstile] siteverify rejected:', data['error-codes'] || 'unknown');
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[turnstile] siteverify exception:', err instanceof Error ? err.message : 'unknown');
    return false;
  }
}

export function extractClientIp(headers: Headers): string {
  const cf = headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  const xff = headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return headers.get('x-real-ip')?.trim() || '127.0.0.1';
}

export function detectDeviceType(userAgent: string | null): string {
  if (!userAgent) return 'unknown';
  if (/tablet|ipad|playbook|silk/i.test(userAgent)) return 'tablet';
  if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

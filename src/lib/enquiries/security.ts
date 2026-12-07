const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_WINDOW = 5;

const ipBuckets = new Map<string, number[]>();

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const key = ip || 'unknown';
  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const timestamps = (ipBuckets.get(key) || []).filter(ts => ts > cutoff);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    ipBuckets.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  ipBuckets.set(key, timestamps);

  // Prevent unbounded growth in long-lived processes
  if (ipBuckets.size > 5000) {
    for (const [k, list] of ipBuckets.entries()) {
      if (list.every(ts => ts <= cutoff)) ipBuckets.delete(k);
    }
  }

  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - timestamps.length };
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
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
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

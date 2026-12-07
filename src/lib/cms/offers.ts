export interface OfferRecord {
  id: string | number;
  eyebrow?: string | null;
  title: string;
  text: string;
  announcementText?: string | null;
  linkLabel?: string | null;
  linkUrl?: string | null;
  startsAtIst: string;
  endsAtIst: string;
  placements?: string[] | null;
}

/**
 * Checks whether an offer is currently active using explicit start/end timestamps.
 */
export function isOfferActive(offer: Pick<OfferRecord, 'startsAtIst' | 'endsAtIst'>, now: Date = new Date()): boolean {
  const startMs = Date.parse(offer.startsAtIst);
  const endMs = Date.parse(offer.endsAtIst);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return false;
  const nowMs = now.getTime();
  return nowMs >= startMs && nowMs <= endMs;
}

export function formatIstDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  }).format(d);
}

/**
 * Converts YouTube links into privacy-enhanced youtube-nocookie embed URLs (WEB-6).
 * Returns null for unrecognized/unapproved URLs.
 */
export function toEmbedVideoInfo(
  rawUrl?: string | null
): { kind: 'youtube'; embedUrl: string } | { kind: 'video'; src: string } | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const u = rawUrl.trim();
  if (u.startsWith('/')) {
    return { kind: 'video', src: u };
  }
  try {
    const parsed = new URL(u);
    if (parsed.protocol !== 'https:') return null;

    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (!id) return null;
      return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` };
    }

    if (
      parsed.hostname === 'www.youtube.com' ||
      parsed.hostname === 'youtube.com' ||
      parsed.hostname === 'www.youtube-nocookie.com'
    ) {
      let id = parsed.searchParams.get('v');
      if (!id && parsed.pathname.startsWith('/embed/')) {
        id = parsed.pathname.split('/embed/')[1]?.split('/')[0] ?? null;
      }
      if (!id && parsed.pathname.startsWith('/shorts/')) {
        id = parsed.pathname.split('/shorts/')[1]?.split('/')[0] ?? null;
      }
      if (!id) return null;
      return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` };
    }

    if (parsed.hostname.endsWith('.supabase.co')) {
      return { kind: 'video', src: parsed.toString() };
    }
    return null;
  } catch {
    return null;
  }
}

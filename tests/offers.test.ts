import { describe, expect, it } from 'vitest';
import { isOfferActive, toEmbedVideoInfo } from '../src/lib/cms/offers';

describe('CMS offers and video embed helpers', () => {
  it('activates offers only between start and end timestamps (IST)', () => {
    const offer = {
      startsAtIst: '2026-12-01T00:00:00+05:30',
      endsAtIst: '2027-03-31T23:59:59+05:30'
    };

    expect(isOfferActive(offer, new Date('2026-11-30T18:00:00Z'))).toBe(false); // Before Dec 1 IST
    expect(isOfferActive(offer, new Date('2026-12-07T12:00:00+05:30'))).toBe(true);
    expect(isOfferActive(offer, new Date('2027-04-01T00:00:05+05:30'))).toBe(false); // Expired
  });

  it('converts YouTube URLs to youtube-nocookie embeds and rejects unsafe URLs', () => {
    expect(toEmbedVideoInfo('https://www.youtube.com/watch?v=M7lc1UVf-VE')).toEqual({
      kind: 'youtube',
      embedUrl: 'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?rel=0'
    });
    expect(toEmbedVideoInfo('https://youtu.be/M7lc1UVf-VE')).toEqual({
      kind: 'youtube',
      embedUrl: 'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?rel=0'
    });
    expect(toEmbedVideoInfo('javascript:alert(1)')).toBeNull();
    expect(toEmbedVideoInfo('https://evil.example.com/embed')).toBeNull();
    expect(toEmbedVideoInfo('')).toBeNull();
  });
});

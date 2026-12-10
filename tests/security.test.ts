import { describe, expect, it } from 'vitest';
import { createSignedPreviewToken, verifySignedPreviewToken } from '../src/lib/cms/previewToken';
import { checkAuthRateLimit } from '../src/lib/enquiries/security';
import { safeJsonLd, sanitizeHref, sanitizeRefParam } from '../src/lib/security/sanitize';

describe('Security hardening helpers', () => {
  it('neutralizes script breakout characters in JSON-LD output', () => {
    const out = safeJsonLd({ title: '</script><script>alert(1)</script>&test' });
    expect(out).not.toContain('</script>');
    expect(out).not.toContain('<script>');
    expect(out).toContain('\\u003c/script\\u003e');
    expect(out).toContain('\\u0026test');
  });

  it('allows safe URL schemes and rejects XSS / protocol-relative URLs', () => {
    expect(sanitizeHref('/book-a-demo')).toBe('/book-a-demo');
    expect(sanitizeHref('#section')).toBe('#section');
    expect(sanitizeHref('https://speakupstepup.com/guide')).toBe('https://speakupstepup.com/guide');
    expect(sanitizeHref('mailto:hello@speakupstepup.com')).toBe('mailto:hello@speakupstepup.com');
    expect(sanitizeHref('tel:+918860050157')).toBe('tel:+918860050157');

    expect(sanitizeHref('javascript:alert(1)')).toBe('#');
    expect(sanitizeHref('  JaVaScRiPt:alert(1)  ')).toBe('#');
    expect(sanitizeHref('data:text/html,<script>alert(1)</script>')).toBe('#');
    expect(sanitizeHref('vbscript:msgbox(1)')).toBe('#');
    expect(sanitizeHref('//evil.example.com/phish')).toBe('#');
  });

  it('validates enquiry reference query parameter strictly', () => {
    expect(sanitizeRefParam('SUSU-2026-000001')).toBe('SUSU-2026-000001');
    expect(sanitizeRefParam('susu-2026-000001')).toBe('SUSU-2026-000001');
    expect(sanitizeRefParam('<script>alert(1)</script>')).toBeNull();
    expect(sanitizeRefParam('https://evil.com')).toBeNull();
  });

  it('signs and verifies expiring preview tokens bound to slug', () => {
    const token = createSignedPreviewToken('about', 60_000);
    expect(verifySignedPreviewToken(token, 'about')).toBe(true);
    expect(verifySignedPreviewToken(token, 'home')).toBe(false);
    expect(verifySignedPreviewToken(`${token}tampered`, 'about')).toBe(false);
    expect(verifySignedPreviewToken('1', 'about')).toBe(false);

    const expired = createSignedPreviewToken('about', -1000);
    expect(verifySignedPreviewToken(expired, 'about')).toBe(false);
  });

  it('rate limits repeated auth/2FA verification attempts', () => {
    const key = `2fa:test-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      expect(checkAuthRateLimit(key, 5, 60_000).allowed).toBe(true);
    }
    expect(checkAuthRateLimit(key, 5, 60_000).allowed).toBe(false);
  });
});

import Link from 'next/link';
import React from 'react';
import type { CmsSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';
import { ObfuscatedEmail } from './ObfuscatedEmail';

export function SiteFooter({ settings }: { settings: CmsSiteSettings | null }) {
  const partnerLogoUrl = settings?.partnerLogoUrl || '/assets/4b3301ff3fc577b5c966e9ecee22b291.png';
  const partnerLogoAlt = settings?.partnerLogoAlt || 'Tricks – Let’s Connect the Dots';
  const phone = settings?.contactPhone || '+91 88600 50157';
  const whatsappNumber = (settings?.whatsappNumber || '918860050157').replace(/\D/g, '');
  const prefill = encodeURIComponent(
    settings?.whatsappPrefill || 'Hi, I’d like to know more about Speak Up Step Up'
  );
  const email = settings?.contactEmail || 'hello@speakupstepup.com';

  const footerLinks = settings?.footerLinks?.length
    ? settings.footerLinks
    : [
        { label: 'How to play', href: '/how-to-play' },
        { label: 'Steps', href: '/steps' },
        { label: 'For schools & colleges', href: '/for-schools-and-colleges' },
        { label: 'Resources', href: '/resources' },
        { label: 'Free game', href: '/free-game' },
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/contact' },
        { label: 'Book a free demo', href: '/book-a-demo' }
      ];

  const legalLinks = settings?.legalLinks?.length
    ? settings.legalLinks
    : [
        { label: 'Privacy Policy', href: '/privacy-policy' },
        { label: 'Terms of Use', href: '/terms' }
      ];

  return (
    <>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={partnerLogoUrl} alt={partnerLogoAlt} width={120} height={40} />
            <span className="footer-tagline">{settings?.tagline || 'Learn as you play'}</span>
            <p className="footer-meta">
              <a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a> ·{' '}
              <a href={`https://wa.me/${whatsappNumber}?text=${prefill}`} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>{' '}
              · <ObfuscatedEmail email={email} />
            </p>
          </div>

          <div className="footer-cols">
            <nav aria-label="Footer navigation" className="footer-nav">
              {footerLinks.map(l => (
                <Link key={l.href} href={sanitizeHref(l.href, '/')}>
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="footer-legal">
              {legalLinks.map(l => (
                <Link key={l.href} href={sanitizeHref(l.href, '/')}>
                  {l.label}
                </Link>
              ))}
              <span>{settings?.copyrightText || '© 2026 Speak Up Step Up · speakupstepup.com'}</span>
            </div>
          </div>
        </div>
      </footer>

      <div className="mobile-sticky-bar" aria-label="Quick contact actions">
        <a href={`tel:${phone.replace(/\s+/g, '')}`} className="msb-btn msb-ghost">
          Call
        </a>
        <a
          href={`https://wa.me/${whatsappNumber}?text=${prefill}`}
          target="_blank"
          rel="noopener noreferrer"
          className="msb-btn msb-ghost"
        >
          WhatsApp
        </a>
        <Link href="/book-a-demo" className="msb-btn msb-primary">
          Book a free demo
        </Link>
      </div>
    </>
  );
}

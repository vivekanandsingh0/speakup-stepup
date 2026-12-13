import Link from 'next/link';
import React from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import type { CmsSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';
import { ObfuscatedEmail } from './ObfuscatedEmail';

const DEFAULT_FOOTER_LINKS = [
  { label: 'Our Approach', href: '/approach' },
  { label: 'Speak Up Step Up', href: '/games/speak-up-step-up' },
  { label: 'Whaaat!?', href: '/games/whaaat' },
  { label: 'NEP 2020 Alignment', href: '/nep-2020' },
  { label: 'For Institutions', href: '/institutions' },
  { label: 'Resources', href: '/resources' },
  { label: 'About TRICKS', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Book a Demo', href: '/book-a-demo' }
];

export function SiteFooter({ settings }: { settings: CmsSiteSettings | null }) {
  const logoUrl = settings?.partnerLogoUrl || settings?.logoUrl || BRAND_ASSETS.tricksLogo;
  const logoAlt = settings?.partnerLogoAlt || 'TRICKS – Crafting Confident Communicators';
  const phone = settings?.contactPhone || '+91 88600 50157';
  const whatsappNumber = (settings?.whatsappNumber || '918860050157').replace(/\D/g, '');
  const prefill = encodeURIComponent(
    settings?.whatsappPrefill || 'Hi, I’d like to know more about TRICKS learning games'
  );
  const email = settings?.contactEmail || 'hello@speakupstepup.com';

  const footerLinks = settings?.footerLinks?.length ? settings.footerLinks : DEFAULT_FOOTER_LINKS;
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
            <img src={logoUrl} alt={logoAlt} width={140} height={38} />
            <span className="footer-tagline">{settings?.tagline || 'Crafting Confident Communicators.'}</span>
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
              <span>{settings?.copyrightText || '© 2026 TRICKS · Crafting Confident Communicators.'}</span>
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
          Book a Demo
        </Link>
      </div>
    </>
  );
}

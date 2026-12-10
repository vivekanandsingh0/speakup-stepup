'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import type { CmsSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';

export function SiteHeader({ settings }: { settings: CmsSiteSettings | null }) {
  const [open, setOpen] = useState(false);

  const siteName = settings?.siteName || 'Speak Up Step Up';
  const logoUrl = settings?.logoUrl || '/assets/89f478709397fde851da0dedbd5e4d3b.png';
  const partnerLogoUrl = settings?.partnerLogoUrl || '/assets/4b3301ff3fc577b5c966e9ecee22b291.png';
  const partnerLogoAlt = settings?.partnerLogoAlt || 'Tricks – Let’s Connect the Dots';
  const ctaLabel = settings?.headerCtaLabel?.trim() || '';
  const ctaHref = settings?.headerCtaHref?.trim() || '';

  const navLinks = settings?.headerLinks?.length
    ? settings.headerLinks
    : [
        { label: 'How to play', href: '/how-to-play', isGameLink: false },
        { label: 'Steps', href: '/steps', isGameLink: false },
        { label: 'For schools', href: '/for-schools-and-colleges', isGameLink: false },
        { label: 'Resources', href: '/resources', isGameLink: false },
        { label: 'About', href: '/about', isGameLink: false },
        { label: 'Contact', href: '/contact', isGameLink: false }
      ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 1120) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const gameLink = navLinks.find(l => l.isGameLink);
  const regularLinks = navLinks.filter(l => !l.isGameLink);

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link href="/" className="nav-brand" aria-label={`${siteName} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoUrl} alt={siteName} width={116} height={48} />
        </Link>

        <nav className="nav-desktop" aria-label="Primary navigation">
          <div className="nav-links">
            {regularLinks.map(item => (
              <Link key={item.href} href={sanitizeHref(item.href, '/')} className="nav-link">
                {item.label}
              </Link>
            ))}
          </div>
          <div className="nav-actions">
            {gameLink ? (
              <Link href={sanitizeHref(gameLink.href, '/free-game')} className="nav-play">
                {gameLink.label}
              </Link>
            ) : null}
            {ctaLabel && ctaHref ? (
              <Link href={sanitizeHref(ctaHref, '/book-a-demo')} className="nav-demo">
                {ctaLabel}
              </Link>
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={partnerLogoUrl} alt={partnerLogoAlt} className="nav-tricks" width={118} height={38} />
          </div>
        </nav>

        <div className="nav-mobile-controls">
          {gameLink ? (
            <Link href={gameLink.href} className="nav-play">
              {gameLink.label}
            </Link>
          ) : null}
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="nav-drawer"
            aria-label="Toggle navigation menu"
            onClick={() => setOpen(v => !v)}
          >
            {open ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <nav id="nav-drawer" className={`nav-drawer ${open ? 'open' : ''}`} aria-label="Mobile navigation" hidden={!open}>
        <div className="nav-drawer-links">
          {regularLinks.map(item => (
            <Link key={item.href} href={sanitizeHref(item.href, '/')} className="nav-link" onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </div>
        {gameLink || (ctaLabel && ctaHref) ? (
          <div className="nav-drawer-actions">
            {gameLink ? (
              <Link href={sanitizeHref(gameLink.href, '/free-game')} className="nav-play" onClick={() => setOpen(false)}>
                {gameLink.label}
              </Link>
            ) : null}
            {ctaLabel && ctaHref ? (
              <Link href={sanitizeHref(ctaHref, '/book-a-demo')} className="nav-demo" onClick={() => setOpen(false)}>
                {ctaLabel}
              </Link>
            ) : null}
          </div>
        ) : null}
        <div className="nav-drawer-footer">
          <span>{settings?.tagline || 'Learn as you play'}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={partnerLogoUrl} alt={partnerLogoAlt} className="nav-tricks" width={118} height={38} />
        </div>
      </nav>
    </header>
  );
}

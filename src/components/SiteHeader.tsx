'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import type { CmsSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M6.2 4.3a1 1 0 011.5-.85l8.8 5.7a1 1 0 010 1.7l-8.8 5.7a1 1 0 01-1.5-.85V4.3z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function SiteHeader({ settings }: { settings: CmsSiteSettings | null }) {
  const [open, setOpen] = useState(false);

  const siteName = settings?.siteName || 'Speak Up Step Up';
  const tagline = settings?.tagline?.trim() || 'The English Speaking Game for Classrooms';
  const logoUrl = settings?.logoUrl || '/assets/89f478709397fde851da0dedbd5e4d3b.png';
  const partnerLogoUrl = settings?.partnerLogoUrl || '/assets/4b3301ff3fc577b5c966e9ecee22b291.png';
  const partnerLogoAlt = settings?.partnerLogoAlt || 'Tricks – Let’s Connect the Dots';
  const ctaLabel = settings?.headerCtaLabel?.trim() || 'Book a Demo';
  const ctaHref = settings?.headerCtaHref?.trim() || '/book-a-demo';

  const navLinks = settings?.headerLinks?.length
    ? settings.headerLinks
    : [
        { label: 'How it Works', href: '/how-to-play', isGameLink: false },
        { label: 'Learning Journey', href: '/steps', isGameLink: false },
        { label: 'Classroom', href: '/how-to-play#ways-to-play', isGameLink: false },
        { label: 'For Institutions', href: '/for-schools-and-colleges', isGameLink: false },
        { label: 'Resources', href: '/resources', isGameLink: false },
        { label: 'Play a Game', href: '/game.html', isGameLink: true }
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

  const renderGameButton = (hrefRaw: string, label: string, onClick?: () => void) => {
    const href = sanitizeHref(hrefRaw, '/game.html');
    const isStatic = href.endsWith('.html');
    if (isStatic) {
      return (
        <a href={href} className="nav-play" onClick={onClick}>
          <PlayIcon />
          <span>{label}</span>
        </a>
      );
    }
    return (
      <Link href={href} className="nav-play" onClick={onClick}>
        <PlayIcon />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <header className="site-header">
      <div className="nav-inner">
        <div className="nav-brand-group">
          <Link href="/" className="nav-brand" aria-label={`${siteName} home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoUrl} alt={siteName} width={132} height={46} />
          </Link>
          <span className="nav-divider" aria-hidden="true" />
          <span className="nav-tagline">{tagline}</span>
        </div>

        <nav className="nav-desktop" aria-label="Primary navigation">
          <div className="nav-links">
            {regularLinks.map((item, idx) => (
              <Link key={`${item.label}-${idx}`} href={sanitizeHref(item.href, '/')} className="nav-link">
                {item.label}
              </Link>
            ))}
          </div>
          <div className="nav-actions">
            {gameLink ? renderGameButton(gameLink.href, gameLink.label) : null}
            {ctaLabel && ctaHref ? (
              <Link href={sanitizeHref(ctaHref, '/book-a-demo')} className="nav-demo">
                <CalendarIcon />
                <span>{ctaLabel}</span>
              </Link>
            ) : null}
          </div>
        </nav>

        <div className="nav-mobile-controls">
          {gameLink ? renderGameButton(gameLink.href, gameLink.label) : null}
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
          {regularLinks.map((item, idx) => (
            <Link key={`${item.label}-${idx}`} href={sanitizeHref(item.href, '/')} className="nav-link" onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </div>
        {gameLink || (ctaLabel && ctaHref) ? (
          <div className="nav-drawer-actions">
            {gameLink ? renderGameButton(gameLink.href, gameLink.label, () => setOpen(false)) : null}
            {ctaLabel && ctaHref ? (
              <Link href={sanitizeHref(ctaHref, '/book-a-demo')} className="nav-demo" onClick={() => setOpen(false)}>
                <CalendarIcon />
                <span>{ctaLabel}</span>
              </Link>
            ) : null}
          </div>
        ) : null}
        <div className="nav-drawer-footer">
          <span>{tagline}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={partnerLogoUrl} alt={partnerLogoAlt} className="nav-tricks" width={118} height={38} />
        </div>
      </nav>
    </header>
  );
}

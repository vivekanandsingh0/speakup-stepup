'use client';

import { Calendar, ChevronDown, Menu, Play, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import type { CmsSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';

const DEFAULT_TRICKS_NAV = [
  { label: 'Home', href: '/', isGameLink: false },
  { label: 'Our Approach', href: '/approach', isGameLink: false },
  { label: 'Our Games', href: '/games', isGameLink: false },
  { label: 'For Institutions', href: '/institutions', isGameLink: false },
  { label: 'Resources', href: '/resources', isGameLink: false },
  { label: 'About TRICKS', href: '/about', isGameLink: false }
];

const GAME_SUBLINKS = [
  { label: 'Speak Up Step Up', href: '/games/speak-up-step-up', badge: 'Physical · Hybrid & Online soon' },
  { label: 'Whaaat!?', href: '/games/whaaat', badge: 'Online Free · Cards B2B/B2C' }
];

export function SiteHeader({ settings }: { settings: CmsSiteSettings | null }) {
  const [open, setOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const pathname = usePathname() || '/';

  const siteName = settings?.siteName || 'TRICKS';
  const tagline = settings?.tagline?.trim() || 'Crafting Confident Communicators.';
  const logoUrl = settings?.logoUrl || BRAND_ASSETS.tricksLogo;
  const ctaLabel = settings?.headerCtaLabel?.trim() || 'Book a Demo';
  const ctaHref = settings?.headerCtaHref?.trim() || '/book-a-demo';

  const navLinks = settings?.headerLinks?.length ? settings.headerLinks : DEFAULT_TRICKS_NAV;
  const gameLink = navLinks.find(l => l.isGameLink);
  const regularLinks = navLinks.filter(l => !l.isGameLink);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setGamesOpen(false);
      }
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

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="site-header">
      <div className="nav-inner">
        <div className="nav-brand-group">
          <Link href="/" className="nav-brand" aria-label={`${siteName} home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoUrl} alt={`${siteName} – ${tagline}`} width={130} height={35} />
          </Link>
          <span className="nav-divider" aria-hidden="true" />
          <span className="nav-tagline">{tagline}</span>
        </div>

        <nav className="nav-desktop" aria-label="Primary navigation">
          <div className="nav-links">
            {regularLinks.map((item, idx) => {
              const safeHref = sanitizeHref(item.href, '/');
              if (safeHref === '/games') {
                return (
                  <div
                    key={`${item.label}-${idx}`}
                    className="nav-dropdown-wrap"
                    onMouseEnter={() => setGamesOpen(true)}
                    onMouseLeave={() => setGamesOpen(false)}
                  >
                    <Link
                      href={safeHref}
                      className={`nav-link nav-link-has-menu ${isActive(safeHref) ? 'is-active' : ''}`}
                      aria-expanded={gamesOpen}
                      onFocus={() => setGamesOpen(true)}
                    >
                      <span>{item.label}</span>
                      <ChevronDown size={15} strokeWidth={2.2} aria-hidden="true" />
                    </Link>
                    <div className={`nav-dropdown ${gamesOpen ? 'is-open' : ''}`} role="menu" aria-label="TRICKS games">
                      {GAME_SUBLINKS.map(sub => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          role="menuitem"
                          className="nav-dropdown-item"
                          onClick={() => setGamesOpen(false)}
                        >
                          <span className="nav-dropdown-title">{sub.label}</span>
                          <span className="nav-dropdown-meta">{sub.badge}</span>
                        </Link>
                      ))}
                      <Link
                        href="/games"
                        role="menuitem"
                        className="nav-dropdown-all"
                        onClick={() => setGamesOpen(false)}
                      >
                        View all TRICKS games →
                      </Link>
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={`${item.label}-${idx}`}
                  href={safeHref}
                  className={`nav-link ${isActive(safeHref) ? 'is-active' : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="nav-actions">
            {gameLink ? (
              <a href={sanitizeHref(gameLink.href, '/game.html')} className="nav-play">
                <Play size={14} fill="currentColor" aria-hidden="true" />
                <span>{gameLink.label}</span>
              </a>
            ) : null}
            {ctaLabel && ctaHref ? (
              <Link href={sanitizeHref(ctaHref, '/book-a-demo')} className="nav-demo">
                <Calendar size={15} strokeWidth={2.1} aria-hidden="true" />
                <span>{ctaLabel}</span>
              </Link>
            ) : null}
          </div>
        </nav>

        <div className="nav-mobile-controls">
          {ctaLabel && ctaHref ? (
            <Link href={sanitizeHref(ctaHref, '/book-a-demo')} className="nav-demo nav-demo-compact">
              <Calendar size={14} strokeWidth={2.1} aria-hidden="true" />
              <span>{ctaLabel}</span>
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
            {open ? <X size={21} strokeWidth={2.2} aria-hidden="true" /> : <Menu size={21} strokeWidth={2.2} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav id="nav-drawer" className={`nav-drawer ${open ? 'open' : ''}`} aria-label="Mobile navigation" hidden={!open}>
        <div className="nav-drawer-links">
          {regularLinks.map((item, idx) => {
            const safeHref = sanitizeHref(item.href, '/');
            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                <Link href={safeHref} className="nav-link" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
                {safeHref === '/games' ? (
                  <div className="nav-drawer-sublinks">
                    {GAME_SUBLINKS.map(sub => (
                      <Link key={sub.href} href={sub.href} className="nav-drawer-sublink" onClick={() => setOpen(false)}>
                        <span>{sub.label}</span>
                        <span className="nav-drawer-submeta">{sub.badge}</span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </React.Fragment>
            );
          })}
        </div>
        <div className="nav-drawer-actions">
          {ctaLabel && ctaHref ? (
            <Link href={sanitizeHref(ctaHref, '/book-a-demo')} className="nav-demo" onClick={() => setOpen(false)}>
              <Calendar size={15} strokeWidth={2.1} aria-hidden="true" />
              <span>{ctaLabel}</span>
            </Link>
          ) : null}
          <a href="/game.html" className="nav-play" onClick={() => setOpen(false)}>
            <Play size={14} fill="currentColor" aria-hidden="true" />
            <span>Play Sample Round</span>
          </a>
        </div>
      </nav>
    </header>
  );
}

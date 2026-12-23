'use client';

import { Calendar, ChevronDown, Menu, Play, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { BRAND_ASSETS } from '@/design-system/assetCatalog';
import type { CmsGameDoc, CmsNavLink, CmsNavSubLink, CmsSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';

const DEFAULT_TRICKS_NAV: CmsNavLink[] = [
  { label: 'Home', href: '/', isGameLink: false },
  { label: 'Our Approach', href: '/approach', isGameLink: false },
  { label: 'Our Games', href: '/games', isGameLink: false, autoPopulateGamesDropdown: true },
  { label: 'For Institutions', href: '/institutions', isGameLink: false },
  { label: 'Resources', href: '/resources', isGameLink: false },
  { label: 'About TRICKS', href: '/about', isGameLink: false }
];

const FALLBACK_GAME_SUBLINKS: CmsNavSubLink[] = [
  { label: 'Speak Up Step Up', href: '/games/speak-up-step-up', badge: 'Physical · Hybrid & Online soon' },
  { label: 'Whaaat!?', href: '/games/whaaat', badge: 'Online Free · Cards B2B/B2C' }
];

function resolveSubLinks(item: CmsNavLink, games?: CmsGameDoc[]): CmsNavSubLink[] {
  if (item.subLinks && item.subLinks.length > 0) {
    return item.subLinks;
  }
  const safeHref = sanitizeHref(item.href, '/');
  if (item.autoPopulateGamesDropdown || safeHref === '/games') {
    if (games && games.length > 0) {
      return games.map(g => ({
        label: g.title,
        href: `/games/${g.slug}`,
        badge: g.formats?.map(f => f.availabilityLabel).slice(0, 2).join(' · ') || g.tagline
      }));
    }
    return FALLBACK_GAME_SUBLINKS;
  }
  return [];
}

export function SiteHeader({
  settings,
  games = []
}: {
  settings: CmsSiteSettings | null;
  games?: CmsGameDoc[];
}) {
  const [open, setOpen] = useState(false);
  const [openMenuIdx, setOpenMenuIdx] = useState<number | null>(null);
  const pathname = usePathname() || '/';

  const siteName = settings?.siteName || 'TRICKS';
  const tagline = settings?.tagline?.trim() || 'Crafting Confident Communicators.';
  const logoUrl =
    settings?.logoUpload?.supabaseUrl || settings?.logoUpload?.url || settings?.logoUrl || BRAND_ASSETS.tricksLogo;
  const ctaLabel = settings?.headerCtaLabel?.trim() || 'Book a Demo';
  const ctaHref = settings?.headerCtaHref?.trim() || '/book-a-demo';

  const navLinks = settings?.headerLinks?.length ? settings.headerLinks : DEFAULT_TRICKS_NAV;
  const gameLink = navLinks.find(l => l.isGameLink);
  const regularLinks = navLinks.filter(l => !l.isGameLink);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setOpenMenuIdx(null);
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
              const subLinks = resolveSubLinks(item, games);
              const isExternal = Boolean(item.openInNewTab) || /^https?:\/\//i.test(safeHref);
              if (subLinks.length > 0) {
                const dropdownOpen = openMenuIdx === idx;
                return (
                  <div
                    key={`${item.label}-${idx}`}
                    className="nav-dropdown-wrap"
                    onMouseEnter={() => setOpenMenuIdx(idx)}
                    onMouseLeave={() => setOpenMenuIdx(null)}
                  >
                    <Link
                      href={safeHref}
                      className={`nav-link nav-link-has-menu ${isActive(safeHref) ? 'is-active' : ''}`}
                      aria-expanded={dropdownOpen}
                      onFocus={() => setOpenMenuIdx(idx)}
                    >
                      <span>{item.label}</span>
                      <ChevronDown size={15} strokeWidth={2.2} aria-hidden="true" />
                    </Link>
                    <div
                      className={`nav-dropdown ${dropdownOpen ? 'is-open' : ''}`}
                      role="menu"
                      aria-label={`${item.label} submenu`}
                    >
                      {subLinks.map((sub, sIdx) => {
                        const subHref = sanitizeHref(sub.href, '/');
                        const subExternal = Boolean(sub.openInNewTab) || /^https?:\/\//i.test(subHref);
                        return (
                          <Link
                            key={`${sub.label}-${sIdx}`}
                            href={subHref}
                            target={subExternal ? '_blank' : undefined}
                            rel={subExternal ? 'noopener noreferrer' : undefined}
                            role="menuitem"
                            className="nav-dropdown-item"
                            onClick={() => setOpenMenuIdx(null)}
                          >
                            <span className="nav-dropdown-title">{sub.label}</span>
                            {sub.badge ? <span className="nav-dropdown-meta">{sub.badge}</span> : null}
                          </Link>
                        );
                      })}
                      <Link
                        href={safeHref}
                        role="menuitem"
                        className="nav-dropdown-all"
                        onClick={() => setOpenMenuIdx(null)}
                      >
                        View all {item.label.toLowerCase()} →
                      </Link>
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={`${item.label}-${idx}`}
                  href={safeHref}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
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
            const subLinks = resolveSubLinks(item, games);
            const isExternal = Boolean(item.openInNewTab) || /^https?:\/\//i.test(safeHref);
            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                <Link
                  href={safeHref}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="nav-link"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
                {subLinks.length > 0 ? (
                  <div className="nav-drawer-sublinks">
                    {subLinks.map((sub, sIdx) => (
                      <Link
                        key={`${sub.href}-${sIdx}`}
                        href={sanitizeHref(sub.href, '/')}
                        className="nav-drawer-sublink"
                        onClick={() => setOpen(false)}
                      >
                        <span>{sub.label}</span>
                        {sub.badge ? <span className="nav-drawer-submeta">{sub.badge}</span> : null}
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
          {gameLink ? (
            <a href={sanitizeHref(gameLink.href, '/game.html')} className="nav-play" onClick={() => setOpen(false)}>
              <Play size={14} fill="currentColor" aria-hidden="true" />
              <span>{gameLink.label}</span>
            </a>
          ) : null}
        </div>
      </nav>
    </header>
  );
}

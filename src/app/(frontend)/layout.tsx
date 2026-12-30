import '../../design-system/tokens.css';
import './frontend.css';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import React from 'react';
import { AnalyticsListeners } from '@/components/AnalyticsListeners';
import { TricksMotionProvider } from '@/components/motion/TricksMotion';
import { OfferAnnouncementBar } from '@/components/OfferAnnouncementBar';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getActiveOffers, getPublishedGames, getSiteSettings } from '@/lib/cms/queries';
import {
  buildOrganizationJsonLd,
  buildSearchVerificationMetadata,
  buildWebSiteJsonLd,
  getBaseUrl
} from '@/lib/cms/seo';
import { safeJsonLd } from '@/lib/security/sanitize';

const plusJakartaSans = localFont({
  src: [
    { path: '../fonts/plus-jakarta-sans-latin.woff2', weight: '200 800', style: 'normal' },
    { path: '../fonts/plus-jakarta-sans-latin-italic.woff2', weight: '200 800', style: 'italic' }
  ],
  display: 'swap',
  variable: '--font-plus-jakarta-sans'
});

const spaceGrotesk = localFont({
  src: '../fonts/space-grotesk-latin.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-space-grotesk'
});

const inter = localFont({
  src: '../fonts/inter-latin.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-inter'
});

const poppins = localFont({
  src: [
    { path: '../fonts/poppins-latin-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/poppins-latin-700.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/poppins-latin-800.woff2', weight: '800', style: 'normal' }
  ],
  display: 'swap',
  variable: '--font-poppins'
});

const safeHex = (val: string | null | undefined, fallback: string) =>
  val && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const verification = buildSearchVerificationMetadata(settings);
  return {
    metadataBase: new URL(getBaseUrl()),
    title: {
      default: settings?.defaultSeoTitle || 'TRICKS | Classroom & Home Learning Games — Speak Up Step Up & Whaaat!?',
      template: '%s'
    },
    ...(verification ? { verification } : {})
  };
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [settings, announcementOffers, games] = await Promise.all([
    getSiteSettings(),
    getActiveOffers('announcement_bar'),
    getPublishedGames()
  ]);

  const activeAnnouncement = announcementOffers[0] ?? null;
  const plausibleDomain = settings?.plausibleDomain || process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  const t = settings?.theme;

  const btnRadiusMap = { pill: '999px', rounded: '14px', soft: '8px' } as const;
  const padMap = {
    airy: 'clamp(76px, 8vw, 124px)',
    balanced: 'clamp(64px, 7vw, 108px)',
    compact: 'clamp(44px, 5vw, 72px)'
  } as const;

  const themeStyle = {
    '--brand-navy': safeHex(t?.brandNavy, '#142340'),
    '--brand-navy-secondary': safeHex(t?.brandNavySecondary, '#263B5D'),
    '--brand-yellow': safeHex(t?.brandYellow, '#F6C84A'),
    '--brand-orange': safeHex(t?.brandOrange, '#E98B4A'),
    '--background-primary': safeHex(t?.backgroundPrimary, '#F7F5EF'),
    '--surface-neutral': safeHex(t?.surfaceNeutral, '#E8E6DF'),
    '--btn-radius': btnRadiusMap[t?.buttonStyle || 'pill'] || '999px',
    '--section-pad-y': padMap[t?.sectionSpacing || 'balanced'] || 'clamp(64px, 7vw, 108px)'
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      style={themeStyle}
      className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} ${inter.variable} ${poppins.variable}`}
    >
      <body>
        <TricksMotionProvider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>

          <OfferAnnouncementBar offer={activeAnnouncement} settings={settings} />
          <SiteHeader settings={settings} games={games} />

          <main id="main-content">{children}</main>

          <SiteFooter settings={settings} />
        </TricksMotionProvider>
        <AnalyticsListeners />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd([buildOrganizationJsonLd(settings), buildWebSiteJsonLd(settings)])
          }}
        />

        {plausibleDomain ? (
          <Script
            defer
            data-domain={plausibleDomain}
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}

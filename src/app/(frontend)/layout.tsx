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
import { getActiveOffers, getSiteSettings } from '@/lib/cms/queries';
import { buildOrganizationJsonLd, buildWebSiteJsonLd, getBaseUrl } from '@/lib/cms/seo';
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

export const metadata: Metadata = {
  metadataBase: new URL(getBaseUrl()),
  title: {
    default: 'TRICKS | Crafting Confident Communicators.',
    template: '%s'
  }
};

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [settings, announcementOffers] = await Promise.all([
    getSiteSettings(),
    getActiveOffers('announcement_bar')
  ]);

  const activeAnnouncement = announcementOffers[0] ?? null;
  const plausibleDomain = settings?.plausibleDomain || process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} ${inter.variable} ${poppins.variable}`}
    >
      <body>
        <TricksMotionProvider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>

          <OfferAnnouncementBar offer={activeAnnouncement} />
          <SiteHeader settings={settings} />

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

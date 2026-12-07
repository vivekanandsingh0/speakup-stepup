import './frontend.css';
import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import Script from 'next/script';
import React from 'react';
import { AnalyticsListeners } from '@/components/AnalyticsListeners';
import { OfferAnnouncementBar } from '@/components/OfferAnnouncementBar';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getActiveOffers, getSiteSettings } from '@/lib/cms/queries';
import { buildOrganizationJsonLd, buildWebSiteJsonLd, getBaseUrl } from '@/lib/cms/seo';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter'
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-poppins'
});

export const metadata: Metadata = {
  metadataBase: new URL(getBaseUrl()),
  title: {
    default: 'Speak Up Step Up | Classroom English Speaking & Tense Game',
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
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <OfferAnnouncementBar offer={activeAnnouncement} />
        <SiteHeader settings={settings} />

        <main id="main-content">{children}</main>

        <SiteFooter settings={settings} />
        <AnalyticsListeners />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([buildOrganizationJsonLd(settings), buildWebSiteJsonLd(settings)])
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

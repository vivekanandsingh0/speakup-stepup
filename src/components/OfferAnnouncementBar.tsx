import Link from 'next/link';
import React from 'react';
import type { OfferRecord } from '@/lib/cms/offers';
import type { CmsSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';

export function OfferAnnouncementBar({
  offer,
  settings
}: {
  offer: OfferRecord | null;
  settings?: CmsSiteSettings | null;
}) {
  if (settings?.showAnnouncementBar === false) return null;

  const text = offer
    ? offer.announcementText || `${offer.title} — ${offer.text}`
    : settings?.announcementFallbackText?.trim() || '';

  if (!text) return null;

  const linkUrl = offer ? offer.linkUrl : settings?.announcementFallbackHref;
  const linkLabel = offer ? offer.linkLabel || 'Claim offer' : settings?.announcementFallbackLinkLabel || 'Learn more';

  return (
    <div className="announcement-bar" role="region" aria-label="Announcement">
      <div className="container announcement-inner">
        <span>{text}</span>
        {linkUrl ? (
          <Link href={sanitizeHref(linkUrl, '/book-a-demo')} className="announcement-link">
            {linkLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

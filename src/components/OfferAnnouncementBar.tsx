import Link from 'next/link';
import React from 'react';
import type { OfferRecord } from '@/lib/cms/offers';
import { sanitizeHref } from '@/lib/security/sanitize';

export function OfferAnnouncementBar({ offer }: { offer: OfferRecord | null }) {
  if (!offer) return null;
  const text = offer.announcementText || `${offer.title} — ${offer.text}`;
  return (
    <div className="announcement-bar" role="region" aria-label="Current offer">
      <div className="container announcement-inner">
        <span>{text}</span>
        {offer.linkUrl ? (
          <Link href={sanitizeHref(offer.linkUrl, '/book-a-demo')} className="announcement-link">
            {offer.linkLabel || 'Claim offer'}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

import Link from 'next/link';
import React from 'react';
import { getSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref } from '@/lib/security/sanitize';

export default async function NotFoundPage() {
  const settings = await getSiteSettings();

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 700 }}>
        <p className="eyebrow">{settings?.notFoundEyebrow || '404 · PAGE NOT FOUND'}</p>
        <h1 className="hero-h1" style={{ marginTop: 8 }}>
          {settings?.notFoundHeading || 'We couldn’t find that page'}
        </h1>
        <p className="body-p" style={{ marginTop: 14 }}>
          {settings?.notFoundBody ||
            'The link may have moved or been mistyped. You can head back to the homepage or book a demo for your institution.'}
        </p>
        <div className="cta-row" style={{ marginTop: 24 }}>
          <Link href={sanitizeHref(settings?.notFoundPrimaryHref, '/')} className="btn-primary">
            {settings?.notFoundPrimaryLabel || 'Go to home'}
          </Link>
          <Link href={sanitizeHref(settings?.notFoundSecondaryHref, '/book-a-demo')} className="btn-outline">
            {settings?.notFoundSecondaryLabel || 'Book a demo'}
          </Link>
        </div>
      </div>
    </section>
  );
}

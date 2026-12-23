import type { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';
import { getSiteSettings } from '@/lib/cms/queries';
import { sanitizeHref, sanitizeRefParam } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `Thank You | ${settings?.siteName || 'TRICKS'}`,
    description: 'Your demo enquiry has been received.',
    robots: { index: false, follow: false }
  };
}

export default async function ThankYouPage({
  searchParams
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const ref = sanitizeRefParam(sp?.ref);
  const phone = settings?.contactPhone || '+91 88600 50157';
  const whatsapp = (settings?.whatsappNumber || '918860050157').replace(/\D/g, '');
  const prefill = encodeURIComponent(
    `${settings?.whatsappPrefill || 'Hi, I just booked a demo.'}${ref ? ` Reference: ${ref}` : ''}`
  );
  const sla =
    settings?.enquirySuccessSla ||
    'Our team will reach out to you within one business day via phone or WhatsApp.';

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 740 }}>
        <p className="eyebrow">{settings?.thankYouEyebrow || 'DEMO REQUEST RECEIVED'}</p>
        <h1 className="hero-h1" style={{ marginTop: 8 }}>
          {settings?.thankYouHeading || 'Thank you for booking a demo'}
        </h1>
        {ref ? (
          <p className="lead" style={{ marginTop: 16 }}>
            Your enquiry reference is <strong>{ref}</strong>.
          </p>
        ) : null}
        <p className="body-p" style={{ marginTop: 14 }}>
          {sla}
        </p>

        <div className="card-box" style={{ marginTop: 28 }}>
          <h2 className="h4">{settings?.thankYouHelpHeading || 'Need to reach us sooner?'}</h2>
          <p className="muted-p">
            Call <a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a> or message us directly on{' '}
            <a href={`https://wa.me/${whatsapp}?text=${prefill}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            .
          </p>
        </div>

        <div className="cta-row" style={{ marginTop: 28 }}>
          <Link href="/" className="btn-primary">
            {settings?.thankYouBackLabel || 'Back to home'}
          </Link>
          <Link href={sanitizeHref(settings?.thankYouSecondaryHref, '/games')} className="btn-outline">
            {settings?.thankYouSecondaryLabel || 'Explore our games'}
          </Link>
        </div>
      </div>
    </section>
  );
}

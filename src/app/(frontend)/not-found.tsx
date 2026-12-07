import Link from 'next/link';
import React from 'react';

export default function NotFoundPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 700 }}>
        <p className="eyebrow">404 · PAGE NOT FOUND</p>
        <h1 className="hero-h1" style={{ marginTop: 8 }}>
          We couldn’t find that page
        </h1>
        <p className="body-p" style={{ marginTop: 14 }}>
          The link may have moved or been mistyped. You can head back to the homepage or book a free demo for your institution.
        </p>
        <div className="cta-row" style={{ marginTop: 24 }}>
          <Link href="/" className="btn-primary">
            Go to home
          </Link>
          <Link href="/book-a-demo" className="btn-outline">
            Book a free demo
          </Link>
        </div>
      </div>
    </section>
  );
}

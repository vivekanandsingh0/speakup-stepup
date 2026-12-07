'use client';

import Link from 'next/link';
import React from 'react';

export default function FrontendError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 700 }}>
        <p className="eyebrow">500 · TEMPORARY ERROR</p>
        <h1 className="hero-h1" style={{ marginTop: 8 }}>
          Something went wrong
        </h1>
        <p className="body-p" style={{ marginTop: 14 }}>
          Please try refreshing the page, or reach us directly to book your demo.
        </p>
        <div className="cta-row" style={{ marginTop: 24 }}>
          <button type="button" onClick={reset} className="btn-primary" style={{ border: 0, cursor: 'pointer' }}>
            Try again
          </button>
          <Link href="/book-a-demo" className="btn-outline">
            Book a free demo
          </Link>
        </div>
      </div>
    </section>
  );
}

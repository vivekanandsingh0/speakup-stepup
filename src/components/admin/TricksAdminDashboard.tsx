import config from '@payload-config';
import Link from 'next/link';
import { getPayload } from 'payload';
import React from 'react';
import { RevalidateCacheButton } from './RevalidateCacheButton';

export async function TricksAdminDashboard() {
  let pagesCount = 0;
  let gamesCount = 0;
  let mediaCount = 0;
  let enquiriesPending = 0;
  let enquiriesFailed = 0;
  let offersCount = 0;

  try {
    const payload = await getPayload({ config });
    const [pages, games, media, pending, failed, offers] = await Promise.all([
      payload.count({ collection: 'pages', where: { _status: { equals: 'published' } }, overrideAccess: true }),
      payload.count({ collection: 'games', where: { published: { equals: true } }, overrideAccess: true }),
      payload.count({ collection: 'media', overrideAccess: true }),
      payload.count({ collection: 'enquiries', where: { crmStatus: { equals: 'pending' } }, overrideAccess: true }),
      payload.count({ collection: 'enquiries', where: { crmStatus: { equals: 'needs_attention' } }, overrideAccess: true }),
      payload.count({ collection: 'offers', overrideAccess: true })
    ]);
    pagesCount = pages.totalDocs;
    gamesCount = games.totalDocs;
    mediaCount = media.totalDocs;
    enquiriesPending = pending.totalDocs;
    enquiriesFailed = failed.totalDocs;
    offersCount = offers.totalDocs;
  } catch {
    // Graceful fallback if DB is temporarily unreachable
  }

  const cardStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.14)',
    borderRadius: 12,
    padding: '12px 14px'
  };

  const quickLinkStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '7px 13px',
    borderRadius: 999,
    background: 'rgba(255,255,255,0.12)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: 600,
    textDecoration: 'none'
  };

  return (
    <section
      aria-label="TRICKS CMS Command Center"
      style={{
        background: 'linear-gradient(135deg, #142340 0%, #263B5D 100%)',
        color: '#F7F5EF',
        borderRadius: 16,
        padding: '22px 24px',
        marginBottom: 24,
        boxShadow: '0 16px 40px rgba(20, 35, 64, 0.16)'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 18
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-block',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#F6C84A',
              marginBottom: 4
            }}
          >
            TRICKS Studio · CMS Command Center
          </span>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#FFFFFF' }}>
            Full Website, Theme, Games &amp; CRM Control
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(247,245,239,0.78)' }}>
            Edit every text block, Media Library image, nav dropdown, form option, theme color, or create new pages &amp; games below.
          </p>
        </div>

        <RevalidateCacheButton />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
          gap: 10,
          marginBottom: 18
        }}
      >
        <div style={cardStyle}>
          <div style={{ fontSize: 11.5, color: 'rgba(247,245,239,0.75)' }}>Published Pages</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF' }}>{pagesCount}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 11.5, color: 'rgba(247,245,239,0.75)' }}>Active Games</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#F6C84A' }}>{gamesCount}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 11.5, color: 'rgba(247,245,239,0.75)' }}>Media Assets</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF' }}>{mediaCount}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 11.5, color: 'rgba(247,245,239,0.75)' }}>Active Offers</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF' }}>{offersCount}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 11.5, color: 'rgba(247,245,239,0.75)' }}>Pending CRM Queue</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: enquiriesFailed > 0 ? '#FCA5A5' : '#86EFAC' }}>
            {enquiriesPending} / {enquiriesFailed} alerts
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Link href="/admin/globals/site-settings" style={quickLinkStyle}>
          Site Settings, Theme &amp; Nav
        </Link>
        <Link href="/admin/collections/pages/create" style={quickLinkStyle}>
          + Create New Page
        </Link>
        <Link href="/admin/collections/games/create" style={quickLinkStyle}>
          + Add New Game
        </Link>
        <Link href="/admin/collections/media" style={quickLinkStyle}>
          Media Library
        </Link>
        <Link href="/admin/collections/enquiries" style={quickLinkStyle}>
          Enquiries &amp; CRM Sync
        </Link>
        <Link href="/admin/collections/redirects" style={quickLinkStyle}>
          301 Redirects
        </Link>
        <a href="/" target="_blank" rel="noopener noreferrer" style={quickLinkStyle}>
          View Live Website ↗
        </a>
      </div>
    </section>
  );
}

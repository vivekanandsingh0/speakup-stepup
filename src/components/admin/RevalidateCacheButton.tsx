'use client';

import React, { useState } from 'react';

export function RevalidateCacheButton() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleClick = async () => {
    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/admin/revalidate', { method: 'POST' });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus('error');
        setMessage(data.error || 'Failed to refresh cache.');
        return;
      }
      setStatus('done');
      setMessage('Live website cache refreshed!');
      setTimeout(() => setStatus('idle'), 3500);
    } catch {
      setStatus('error');
      setMessage('Network error while refreshing cache.');
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <button
        type="button"
        onClick={handleClick}
        disabled={status === 'loading'}
        style={{
          background: '#F6C84A',
          color: '#142340',
          border: '1px solid #D9A21B',
          borderRadius: 999,
          padding: '8px 16px',
          fontSize: 13,
          fontWeight: 700,
          cursor: status === 'loading' ? 'wait' : 'pointer'
        }}
      >
        {status === 'loading' ? 'Refreshing…' : 'Refresh Live Site Cache'}
      </button>
      {message ? (
        <span
          role="status"
          style={{
            fontSize: 12.5,
            fontWeight: 600,
            color: status === 'error' ? '#FCA5A5' : '#86EFAC'
          }}
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}

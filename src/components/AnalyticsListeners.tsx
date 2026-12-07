'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

export function AnalyticsListeners() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';

      if (href.startsWith('tel:')) {
        trackEvent('phone_click');
      } else if (href.includes('wa.me/')) {
        trackEvent('whatsapp_click');
      } else if (href === '/free-game' || href === '/game.html') {
        trackEvent('free_game_click', { target: href });
      } else if (href.startsWith('http://') || href.startsWith('https://')) {
        try {
          const url = new URL(href);
          if (url.hostname !== window.location.hostname) {
            trackEvent('outbound_click', { host: url.hostname });
          }
        } catch {
          // ignore malformed href
        }
      }
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}

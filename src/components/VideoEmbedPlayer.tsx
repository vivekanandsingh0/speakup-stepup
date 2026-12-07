'use client';

import React, { useRef } from 'react';
import { trackEvent } from '@/lib/analytics';

interface VideoEmbedPlayerProps {
  kind: 'youtube' | 'video';
  src: string;
  title: string;
  poster?: string;
}

export function VideoEmbedPlayer({ kind, src, title, poster }: VideoEmbedPlayerProps) {
  const firedRef = useRef(false);

  const onInteract = () => {
    if (firedRef.current) return;
    firedRef.current = true;
    trackEvent('video_play', { title });
  };

  if (kind === 'youtube') {
    return (
      <div className="video-frame-wrap" onPointerDown={onInteract}>
        <iframe
          src={src}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="video-iframe"
        />
      </div>
    );
  }

  return (
    <div className="video-frame-wrap">
      <video controls preload="none" poster={poster} className="video-iframe" onPlay={onInteract}>
        <source src={src} />
      </video>
    </div>
  );
}

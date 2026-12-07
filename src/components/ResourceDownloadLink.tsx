'use client';

import React from 'react';
import { trackEvent } from '@/lib/analytics';

interface ResourceDownloadLinkProps {
  href: string;
  downloadName: string;
  className?: string;
  children: React.ReactNode;
}

export function ResourceDownloadLink({ href, downloadName, className, children }: ResourceDownloadLinkProps) {
  return (
    <a
      href={href}
      download={downloadName}
      className={className}
      onClick={() => trackEvent('guide_download', { asset: downloadName })}
    >
      {children}
    </a>
  );
}

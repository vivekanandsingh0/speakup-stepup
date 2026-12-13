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
  const isExternal = /^https?:\/\//i.test(href);

  return (
    <a
      href={href}
      download={isExternal ? undefined : downloadName}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={className}
      onClick={() => trackEvent('guide_download', { asset: downloadName })}
    >
      {children}
    </a>
  );
}

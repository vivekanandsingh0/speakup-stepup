'use client';

import React, { useEffect, useState } from 'react';

/**
 * Renders an obfuscated email address in SSR HTML (WEB-9) and hydrates
 * to an accessible mailto link in the browser to deter naive email scrapers.
 */
export function ObfuscatedEmail({ email }: { email: string }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const [user = 'hello', domain = 'speakupstepup.com'] = email.split('@');
  if (!hydrated) {
    return <span>{`${user} [at] ${domain.replace(/\./g, ' [dot] ')}`}</span>;
  }

  return <a href={`mailto:${user}@${domain}`}>{`${user}@${domain}`}</a>;
}

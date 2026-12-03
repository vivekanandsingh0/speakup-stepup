import { describe, expect, it, vi } from 'vitest';
import { fetchSiteContent, submitDemoSignup, trackGuideDownload, validateDemoSignup } from '../src/landing/api';
import type { Database } from '../src/lib/database.types';
import type { SupabaseClient } from '@supabase/supabase-js';

describe('landing Supabase API helpers', () => {
  it('validates demo signup inputs cleanly', () => {
    expect(
      validateDemoSignup({
        name: '',
        schoolOrInstitute: 'ABC School',
        city: 'Pune',
        phone: '9876543210'
      }).ok
    ).toBe(false);

    expect(
      validateDemoSignup({
        name: 'Asha',
        schoolOrInstitute: 'ABC School',
        city: 'Pune',
        phone: '123'
      }).ok
    ).toBe(false);

    const valid = validateDemoSignup({
      name: '  Asha  ',
      schoolOrInstitute: ' ABC School ',
      city: ' Pune ',
      phone: ' +91 98765 43210 '
    });
    expect(valid.ok).toBe(true);
    expect(valid.data?.name).toBe('Asha');
    expect(valid.data?.source).toBe('homepage');
  });

  it('inserts valid signup into demo_signups table', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const from = vi.fn().mockReturnValue({ insert });
    const mockClient = { from } as unknown as SupabaseClient<Database>;

    const res = await submitDemoSignup(
      {
        name: 'Asha',
        schoolOrInstitute: 'ABC School',
        city: 'Pune',
        phone: '+91 98765 43210'
      },
      mockClient
    );

    expect(res).toEqual({ ok: true });
    expect(from).toHaveBeenCalledWith('demo_signups');
    expect(insert).toHaveBeenCalledWith({
      name: 'Asha',
      school_or_institute: 'ABC School',
      city: 'Pune',
      phone: '+91 98765 43210',
      source: 'homepage'
    });
  });

  it('returns graceful error when client is unconfigured or insert fails', async () => {
    const noClient = await submitDemoSignup(
      {
        name: 'Asha',
        schoolOrInstitute: 'ABC School',
        city: 'Pune',
        phone: '9876543210'
      },
      null
    );
    expect(noClient.ok).toBe(false);

    const insert = vi.fn().mockResolvedValue({ error: { message: 'db error' } });
    const mockClient = { from: vi.fn().mockReturnValue({ insert }) } as unknown as SupabaseClient<Database>;
    const failed = await submitDemoSignup(
      {
        name: 'Asha',
        schoolOrInstitute: 'ABC School',
        city: 'Pune',
        phone: '9876543210'
      },
      mockClient
    );
    expect(failed.ok).toBe(false);
    expect(failed.error).toContain('Could not submit');
  });

  it('tracks guide downloads and reads site_content safely', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const maybeSingle = vi.fn().mockResolvedValue({ data: { value: { url: 'https://example.com' } }, error: null });
    const eq = vi.fn().mockReturnValue({ maybeSingle });
    const select = vi.fn().mockReturnValue({ eq });
    const from = vi.fn((table: string) => (table === 'guide_downloads' ? { insert } : { select }));
    const mockClient = { from } as unknown as SupabaseClient<Database>;

    await trackGuideDownload('Speak-Up-Step-Up-User-Guide-v2.pdf', 'homepage', mockClient);
    expect(insert).toHaveBeenCalledWith({
      asset_name: 'Speak-Up-Step-Up-User-Guide-v2.pdf',
      page: 'homepage'
    });

    const content = await fetchSiteContent('demo_video', mockClient);
    expect(content).toEqual({ url: 'https://example.com' });
  });
});

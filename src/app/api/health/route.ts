import config from '@payload-config';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const dbUri = process.env.DATABASE_URI || '';
  const hasRealDb = Boolean(dbUri && !dbUri.includes('[YOUR-DATABASE-PASSWORD]'));
  let dbStatus: 'connected' | 'unconfigured' | 'error' = hasRealDb ? 'error' : 'unconfigured';
  let storageStatus: 'connected' | 'unconfigured' | 'error' = 'unconfigured';

  if (hasRealDb) {
    try {
      const payload = await getPayload({ config });
      await payload.findGlobal({ slug: 'site-settings', overrideAccess: true });
      dbStatus = 'connected';
    } catch (err) {
      console.error('[health] DB check failed:', err);
      dbStatus = 'error';
    }
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { error } = await supabase.storage.listBuckets();
      storageStatus = error ? 'error' : 'connected';
    } catch {
      storageStatus = 'error';
    }
  }

  const ok = dbStatus !== 'error' && storageStatus !== 'error';
  return NextResponse.json(
    {
      ok,
      db: dbStatus,
      supabaseStorage: storageStatus,
      timestamp: new Date().toISOString()
    },
    { status: ok ? 200 : 503 }
  );
}

import fs from 'node:fs/promises';
import path from 'node:path';
import '../loadEnv';
import pg from 'pg';

async function run() {
  const dbUri = process.env.DATABASE_URI?.trim();
  if (!dbUri || dbUri.includes('[YOUR-DATABASE-PASSWORD]')) {
    throw new Error('DATABASE_URI must be configured in .env before running RLS lockdown.');
  }

  const sqlPath = path.resolve(process.cwd(), 'supabase', 'lockdown-rls.sql');
  const sql = await fs.readFile(sqlPath, 'utf8');

  const isSupabase = /supabase\.(co|com)/i.test(dbUri);
  const client = new pg.Client({
    connectionString: dbUri,
    ssl: isSupabase ? { rejectUnauthorized: false } : undefined
  });

  await client.connect();
  try {
    await client.query(sql);
    const check = await client.query<{ tablename: string; rowsecurity: boolean }>(
      "SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename"
    );
    const unprotected = check.rows.filter(r => !r.rowsecurity).map(r => r.tablename);
    console.log(`[security:rls] Verified ${check.rows.length} tables in public schema.`);
    if (unprotected.length > 0) {
      throw new Error(`Unprotected tables remain without RLS: ${unprotected.join(', ')}`);
    }
    console.log('[security:rls] All public tables have RLS enabled and anon/authenticated access revoked.');
  } finally {
    await client.end();
  }
}

run().catch(err => {
  console.error('[security:rls] Failed:', err);
  process.exit(1);
});

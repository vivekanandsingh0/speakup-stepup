import config from '@payload-config';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { processPendingOutbox } from '@/lib/enquiries/crmWorker';

function isAuthorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get('authorization');
  return auth === `Bearer ${secret}`;
}

async function handleCron(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const payload = await getPayload({ config });
  const result = await processPendingOutbox(payload, 50);
  return NextResponse.json({ ok: true, ...result });
}

export async function GET(req: Request) {
  return handleCron(req);
}

export async function POST(req: Request) {
  return handleCron(req);
}

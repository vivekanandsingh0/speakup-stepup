import config from '@payload-config';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { getUserRole } from '@/cms/access';
import { recordAuditLog, revalidateCmsCache } from '@/cms/audit';

export async function POST(req: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });

  if (!user) {
    return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  }

  const role = getUserRole(user);
  if (role !== 'owner_admin' && role !== 'publisher' && role !== 'editor') {
    return NextResponse.json({ ok: false, error: 'Insufficient role permissions.' }, { status: 403 });
  }

  revalidateCmsCache();

  await recordAuditLog(payload, {
    actorId: user.id,
    actorEmail: (user as { email?: string }).email,
    action: 'cms_cache_revalidated',
    collectionSlug: 'site-settings',
    summary: 'Manual live-cache refresh triggered from TRICKS CMS Command Center.'
  });

  return NextResponse.json({ ok: true, refreshedAt: new Date().toISOString() });
}

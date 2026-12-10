import config from '@payload-config';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { getUserRole } from '@/cms/access';
import { recordAuditLog } from '@/cms/audit';
import { type StoredEnquiryDoc, processSingleEnquiry } from '@/lib/enquiries/crmWorker';

export async function POST(req: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });

  if (!user) {
    return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  }
  if (getUserRole(user) !== 'owner_admin') {
    return NextResponse.json({ ok: false, error: 'Forbidden: Owner / Admin role required.' }, { status: 403 });
  }

  let body: { enquiryId?: string | number } = {};
  try {
    body = (await req.json()) as { enquiryId?: string | number };
  } catch {
    // Allow empty body to retry all unsynced items
  }

  let retried = 0;
  if (body.enquiryId) {
    const doc = await payload.findByID({
      collection: 'enquiries',
      id: body.enquiryId,
      overrideAccess: true
    });
    if (!doc) {
      return NextResponse.json({ ok: false, error: 'Enquiry not found.' }, { status: 404 });
    }
    await processSingleEnquiry(payload, doc as unknown as StoredEnquiryDoc);
    retried = 1;
  } else {
    const res = await payload.find({
      collection: 'enquiries',
      overrideAccess: true,
      limit: 50,
      where: {
        crmStatus: { in: ['pending', 'needs_attention'] }
      }
    });
    for (const doc of res.docs) {
      await processSingleEnquiry(payload, doc as unknown as StoredEnquiryDoc);
      retried++;
    }
  }

  await recordAuditLog(payload, {
    actorId: user.id,
    actorEmail: (user as { email?: string }).email,
    action: 'enquiries_manual_retry',
    collectionSlug: 'enquiries',
    summary: `Admin triggered manual CRM retry (${retried} records).`
  });

  return NextResponse.json({ ok: true, retried }, { headers: { 'Cache-Control': 'private, no-store, max-age=0' } });
}

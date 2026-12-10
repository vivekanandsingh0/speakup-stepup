import config from '@payload-config';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { getUserRole } from '@/cms/access';
import { recordAuditLog } from '@/cms/audit';

function csvCell(val: unknown): string {
  const s = String(val ?? '');
  // Neutralize CSV formula injection (=, +, -, @, tab, CR)
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });

  if (!user) {
    return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  }
  const role = getUserRole(user);
  if (role !== 'owner_admin' && role !== 'publisher' && role !== 'viewer') {
    return NextResponse.json({ ok: false, error: 'Forbidden.' }, { status: 403 });
  }

  const url = new URL(req.url);
  const statusFilter = url.searchParams.get('status');

  const res = await payload.find({
    collection: 'enquiries',
    overrideAccess: true,
    limit: 1000,
    sort: '-createdAt',
    where: statusFilter ? { crmStatus: { equals: statusFilter } } : undefined
  });

  const headers = [
    'externalReference',
    'enquiryType',
    'createdAt',
    'contactName',
    'phoneE164',
    'email',
    'designation',
    'institutionName',
    'institutionType',
    'city',
    'state',
    'expectedLearners',
    'preferredMethod',
    'preferredTime',
    'preferredDates',
    'message',
    'duplicateOf',
    'crmStatus',
    'crmAttempts',
    'crmLastError',
    'sourcePage',
    'utmSource',
    'utmMedium',
    'utmCampaign'
  ];

  const lines = [
    headers.join(','),
    ...res.docs.map(doc => {
      const record = doc as unknown as Record<string, unknown>;
      return headers.map(h => csvCell(record[h])).join(',');
    })
  ];

  await recordAuditLog(payload, {
    actorId: user.id,
    actorEmail: (user as { email?: string }).email,
    action: 'enquiries_csv_exported',
    collectionSlug: 'enquiries',
    summary: `Exported ${res.docs.length} enquiry rows as CSV.`
  });

  return new NextResponse(lines.join('\r\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="speakup-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Robots-Tag': 'noindex, nofollow'
    }
  });
}

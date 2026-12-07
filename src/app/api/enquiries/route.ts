import config from '@payload-config';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { ingestEnquiry } from '@/lib/enquiries/service';

function formDataToRecord(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of fd.entries()) {
    if (typeof value === 'string') {
      out[key] = value;
    }
  }
  return out;
}

export async function POST(req: Request) {
  const contentType = req.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  let rawBody: unknown;
  try {
    if (isJson) {
      rawBody = await req.json();
    } else {
      const fd = await req.formData();
      rawBody = formDataToRecord(fd);
    }
  } catch {
    if (isJson) {
      return NextResponse.json({ ok: false, error: 'Malformed request body.' }, { status: 400 });
    }
    return NextResponse.redirect(new URL('/book-a-demo?error=invalid_request', req.url), 303);
  }

  try {
    const payload = await getPayload({ config });
    const result = await ingestEnquiry(payload, rawBody, req.headers);

    if (isJson) {
      return NextResponse.json(result, { status: result.status });
    }

    // Progressive enhancement: redirect standard HTML form submissions (no-JS fallback)
    if (result.ok) {
      const thankYou = new URL('/book-a-demo/thank-you', req.url);
      if (result.reference) thankYou.searchParams.set('ref', result.reference);
      return NextResponse.redirect(thankYou, 303);
    }

    const back = new URL('/book-a-demo', req.url);
    back.searchParams.set('error', result.error || 'Please check your details and try again.');
    return NextResponse.redirect(back, 303);
  } catch (err) {
    console.error('[api/enquiries] unexpected error:', err);
    if (isJson) {
      return NextResponse.json(
        { ok: false, error: 'Service temporarily unavailable. Please try again or contact us on WhatsApp.' },
        { status: 500 }
      );
    }
    return NextResponse.redirect(new URL('/book-a-demo?error=server_error', req.url), 303);
  }
}

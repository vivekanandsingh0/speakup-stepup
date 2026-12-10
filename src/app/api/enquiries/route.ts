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

const MAX_ENQUIRY_BYTES = 32 * 1024; // 32 KB hard limit against memory-exhaustion payloads
const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store, max-age=0' };

export async function POST(req: Request) {
  const contentLength = Number(req.headers.get('content-length') || 0);
  if (contentLength > MAX_ENQUIRY_BYTES) {
    return NextResponse.json(
      { ok: false, error: 'Submission payload exceeds size limit.' },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  const contentType = req.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  let rawBody: unknown;
  try {
    if (isJson) {
      const rawText = await req.text();
      if (rawText.length > MAX_ENQUIRY_BYTES) {
        return NextResponse.json(
          { ok: false, error: 'Submission payload exceeds size limit.' },
          { status: 413, headers: NO_STORE_HEADERS }
        );
      }
      rawBody = JSON.parse(rawText);
    } else {
      const fd = await req.formData();
      rawBody = formDataToRecord(fd);
    }
  } catch {
    if (isJson) {
      return NextResponse.json({ ok: false, error: 'Malformed request body.' }, { status: 400, headers: NO_STORE_HEADERS });
    }
    return NextResponse.redirect(new URL('/book-a-demo?error=invalid_request', req.url), 303);
  }

  try {
    const payload = await getPayload({ config });
    const result = await ingestEnquiry(payload, rawBody, req.headers);

    if (isJson) {
      return NextResponse.json(result, { status: result.status, headers: NO_STORE_HEADERS });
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

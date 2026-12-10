import config from '@payload-config';
import { NextResponse } from 'next/server';
import * as OTPAuth from 'otpauth';
import { getPayload } from 'payload';
import { recordAuditLog } from '@/cms/audit';
import { checkAuthRateLimit } from '@/lib/enquiries/security';

const MAX_2FA_BODY_BYTES = 4096;
const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store, max-age=0' };

export async function POST(req: Request) {
  const contentLen = Number(req.headers.get('content-length') || 0);
  if (contentLen > MAX_2FA_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: 'Payload too large.' }, { status: 413, headers: NO_STORE_HEADERS });
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401, headers: NO_STORE_HEADERS });
  }

  const body = (await req.json().catch(() => ({}))) as { action?: 'setup' | 'verify'; token?: string };

  if (body.action === 'setup') {
    const secret = new OTPAuth.Secret({ size: 20 });
    const totp = new OTPAuth.TOTP({
      issuer: 'Speak Up Step Up CMS',
      label: String((user as { email?: string }).email || 'editor'),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret
    });

    await payload.update({
      collection: 'users',
      id: user.id,
      overrideAccess: true,
      data: {
        totpSecret: secret.base32,
        twoFactorEnabled: false
      }
    });

    return NextResponse.json({ ok: true, otpauthUri: totp.toString() }, { headers: NO_STORE_HEADERS });
  }

  if (body.action === 'verify' && body.token) {
    const token = String(body.token).trim();
    if (!/^\d{6}$/.test(token)) {
      return NextResponse.json(
        { ok: false, error: 'Verification code must be 6 digits.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rate = checkAuthRateLimit(`2fa:${String(user.id)}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: 'Too many verification attempts. Please wait 15 minutes and try again.' },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const fullUser = await payload.findByID({
      collection: 'users',
      id: user.id,
      overrideAccess: true
    });
    const base32 = (fullUser as unknown as { totpSecret?: string }).totpSecret;
    if (!base32) {
      return NextResponse.json(
        { ok: false, error: '2FA setup has not been started.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const totp = new OTPAuth.TOTP({
      issuer: 'Speak Up Step Up CMS',
      label: String((user as { email?: string }).email || 'editor'),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(base32)
    });
    const delta = totp.validate({ token, window: 1 });
    if (delta === null) {
      return NextResponse.json(
        { ok: false, error: 'Invalid 2FA verification code.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await payload.update({
      collection: 'users',
      id: user.id,
      overrideAccess: true,
      data: { twoFactorEnabled: true }
    });

    await recordAuditLog(payload, {
      actorId: user.id,
      actorEmail: (user as { email?: string }).email,
      action: '2fa_enabled',
      collectionSlug: 'users',
      documentId: user.id,
      summary: `2FA enabled for ${(user as { email?: string }).email}.`
    });

    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  return NextResponse.json({ ok: false, error: 'Invalid action.' }, { status: 400, headers: NO_STORE_HEADERS });
}

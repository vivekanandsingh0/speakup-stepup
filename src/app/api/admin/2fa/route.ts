import config from '@payload-config';
import { NextResponse } from 'next/server';
import * as OTPAuth from 'otpauth';
import { getPayload } from 'payload';
import { recordAuditLog } from '@/cms/audit';

export async function POST(req: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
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

    return NextResponse.json({
      ok: true,
      otpauthUri: totp.toString()
    });
  }

  if (body.action === 'verify' && body.token) {
    const fullUser = await payload.findByID({
      collection: 'users',
      id: user.id,
      overrideAccess: true
    });
    const base32 = (fullUser as unknown as { totpSecret?: string }).totpSecret;
    if (!base32) {
      return NextResponse.json({ ok: false, error: '2FA setup has not been started.' }, { status: 400 });
    }
    const totp = new OTPAuth.TOTP({
      issuer: 'Speak Up Step Up CMS',
      label: String((user as { email?: string }).email || 'editor'),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(base32)
    });
    const delta = totp.validate({ token: body.token.trim(), window: 1 });
    if (delta === null) {
      return NextResponse.json({ ok: false, error: 'Invalid 2FA verification code.' }, { status: 400 });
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

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: 'Invalid action.' }, { status: 400 });
}

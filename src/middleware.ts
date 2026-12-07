import { type NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Canonical URL normalization: strip trailing slashes on non-root URLs (SEO-4)
  if (pathname.length > 1 && pathname.endsWith('/')) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(/\/+$/, '');
    return NextResponse.redirect(url, 308);
  }

  // Staging protection: Basic Auth + noindex (OPS-1, SEO-8)
  if (process.env.IS_STAGING === 'true') {
    const expectedUser = process.env.STAGING_BASIC_AUTH_USER;
    const expectedPass = process.env.STAGING_BASIC_AUTH_PASSWORD;
    if (expectedUser && expectedPass) {
      const auth = req.headers.get('authorization');
      let valid = false;
      if (auth?.startsWith('Basic ')) {
        try {
          const decoded = atob(auth.slice(6));
          const [u, p] = decoded.split(':');
          valid = u === expectedUser && p === expectedPass;
        } catch {
          valid = false;
        }
      }
      if (!valid) {
        return new NextResponse('Authentication required for staging environment.', {
          status: 401,
          headers: {
            'WWW-Authenticate': 'Basic realm="Speak Up Step Up Staging"',
            'X-Robots-Tag': 'noindex, nofollow'
          }
        });
      }
    }
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};

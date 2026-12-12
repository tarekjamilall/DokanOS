// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getPlatformRootDomains } from '@/lib/tenant/domains';

function withSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );
  return response;
}

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const rawHost = request.headers.get('host') || 'localhost:3000';
  const hostname = rawHost.replace(/^www\./, '').toLowerCase();
  const hostWithoutPort = hostname.split(':')[0];

  // ১. সুপার অ্যাডমিন সিক্রেট ড্যাশবোর্ড গার্ড (/ctrl-hq)
  if (url.pathname.startsWith('/ctrl-hq')) {
    const token = request.cookies.get('payload-token')?.value;
    const isServerAction = Boolean(request.headers.get('next-action'));

    if (!token) {
      if (isServerAction) {
        return withSecurityHeaders(
          NextResponse.json(
            { error: 'Session expired. Please log in again.' },
            { status: 401 }
          )
        );
      }
      return withSecurityHeaders(
        new NextResponse('Page Not Found', {
          status: 404,
          statusText: 'Not Found',
          headers: { 'Content-Type': 'text/plain' },
        })
      );
    }
    return withSecurityHeaders(NextResponse.next());
  }

  // ২. সাবডোমেইন বা কাস্টম ডোমেইন থেকে গোপন অ্যাডমিন প্যানেল (/hq-vault-88 ও /admin) সম্পূর্ণ ব্লক
  const rootDomains = [...getPlatformRootDomains(), 'localhost', '127.0.0.1'];
  if (
    (url.pathname.startsWith('/hq-vault-88') || url.pathname.startsWith('/admin')) &&
    !rootDomains.includes(hostWithoutPort)
  ) {
    return withSecurityHeaders(new NextResponse('Page Not Found', { status: 404 }));
  }

  // ৩. স্ট্যাটিক অ্যাসেট, সিক্রেট প্যানেল ও API বাইপাস
  if (
    url.pathname.startsWith('/hq-vault-88') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/static') ||
    url.pathname.includes('.')
  ) {
    return withSecurityHeaders(NextResponse.next());
  }

  // ৪. রুট ডোমেইন ও লোকালহোস্ট চেক
  if (
    hostWithoutPort === 'localhost' ||
    hostWithoutPort === '127.0.0.1' ||
    getPlatformRootDomains().includes(hostWithoutPort)
  ) {
    return withSecurityHeaders(NextResponse.next());
  }

  // ৫. সাবডোমেইন বা কাস্টম ডোমেইন থেকে টেন্যান্ট শনাক্তকরণ
  let resolvedTenantKey = hostWithoutPort;
  for (const root of rootDomains) {
    if (hostWithoutPort.endsWith(`.${root}`)) {
      resolvedTenantKey = hostWithoutPort.slice(0, -(`.${root}`.length));
      break;
    }
  }

  return withSecurityHeaders(
    NextResponse.rewrite(
      new URL(`/${resolvedTenantKey}${url.pathname}${url.search}`, request.url)
    )
  );
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
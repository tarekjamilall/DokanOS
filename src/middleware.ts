import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get('host') || 'localhost:3000';

  // ========================================================
  // 🛡️ ১. সুপার এডমিন সিক্রেট রুট গার্ড (/ctrl-hq)
  // সবকিছুর আগে এটি যাচাই হবে যাতে কোনো সাবডোমেইন বা অ্যাসেট একে বাইপাস করতে না পারে
  // ========================================================
  if (url.pathname.startsWith('/ctrl-hq')) {
    const token = request.cookies.get('payload-token')?.value;

    // টোকেন না থাকলে কোনো রিডাইরেক্ট নয় — সোজা 404 (Not Found)
    // যাতে হ্যাকার বা বট ভাববে এমন কোনো পেজের অস্তিত্বই নেই
    if (!token) {
      return new NextResponse('Page Not Found', {
        status: 404,
        statusText: 'Not Found',
        headers: {
          'Content-Type': 'text/plain',
        },
      });
    }
    
    // ভ্যালিড সেশন কুকি থাকলে রিকোয়েস্ট নরমালি প্রসিড করবে
    return NextResponse.next();
  }

  // ========================================================
  // ⚙️ ২. স্ট্যাটিক অ্যাসেট, ইন্টারনাল সিস্টেম ও এপিআই রুট বাইপাস
  // ========================================================
  if (
    url.pathname.startsWith('/admin') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/static') ||
    url.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // ========================================================
  // 🌐 ৩. রুট ডোমেইন ডেফিনিশন ও সাবডোমেইন এক্সট্রাকশন
  // ========================================================
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'dokan-os.vercel.app';

  let currentHost = hostname;
  if (hostname.includes(rootDomain)) {
    currentHost = hostname.replace(`.${rootDomain}`, '').replace(`:${url.port}`, '');
  } else {
    currentHost = hostname.replace(`:${url.port}`, '');
  }

  // ========================================================
  // 🏠 ৪. মেইন রুট ডোমেইন ভিজিট (যেমন: dokan-os.vercel.app বা localhost)
  // ========================================================
  if (
    currentHost === rootDomain ||
    currentHost === 'dokan-os.vercel.app' ||
    currentHost === 'localhost:3000' ||
    currentHost === 'localhost' ||
    currentHost === '127.0.0.1'
  ) {
    return NextResponse.next();
  }

  // ========================================================
  // 🏪 ৫. মার্চেন্ট সাবডোমেইন ভিজিট (যেমন: test-4.dokan-os.vercel.app)
  // সরাসরি ডাইনামিক রুট `/[domain]/...` এ রিরাইট হবে
  // ========================================================
  return NextResponse.rewrite(
    new URL(`/${currentHost}${url.pathname}`, request.url)
  );
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
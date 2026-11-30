// src/app/api/auth/logout/route.ts
import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: 'সফলভাবে লগআউট হয়েছে।',
  });

  response.cookies.set('payload-token', '', { httpOnly: true, path: '/', maxAge: 0 });
  response.cookies.set('super_admin_impersonating', '', { httpOnly: true, path: '/', maxAge: 0 });
  response.cookies.set('impersonation_token', '', { httpOnly: true, path: '/', maxAge: 0 });

  return response;
}
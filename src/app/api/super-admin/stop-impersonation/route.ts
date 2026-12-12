// src/app/api/super-admin/stop-impersonation/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete('impersonation_token');

    return NextResponse.json({
      success: true,
      message: 'Impersonation session ended.',
      redirectUrl: '/ctrl-hq-99',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: 'Failed to end session.', error: error.message },
      { status: 500 }
    );
  }
}
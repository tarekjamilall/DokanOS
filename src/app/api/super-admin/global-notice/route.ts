// src/app/api/super-admin/global-notice/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';

export async function GET() {
  try {
    const payload = await getPayload({ config: configPromise });
    const doc: any = await payload.findGlobal({
      slug: 'global-settings',
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      broadcastNotice: doc?.broadcastNotice || '',
      noticeActive: doc?.noticeActive !== false,
      updatedBy: doc?.updatedBy || '',
      updatedAt: doc?.updatedAt || null,
    });
  } catch (error) {
    console.error('Get Global Notice Error:', error);
    return NextResponse.json({
      success: false,
      broadcastNotice: '',
      noticeActive: false,
    });
  }
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config: configPromise });
    const { user } = await payload.auth({ headers: request.headers });

    if (!user || user.role !== 'super-admin') {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
    }

    const body = await request.json();
    const broadcastNotice =
      typeof body.broadcastNotice === 'string' ? body.broadcastNotice.trim() : '';
    const noticeActive = Boolean(body.noticeActive);

    const updated: any = await payload.updateGlobal({
      slug: 'global-settings',
      data: {
        broadcastNotice,
        noticeActive,
        updatedBy: String(user.email || 'Super Admin'),
      },
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      broadcastNotice: updated?.broadcastNotice || '',
      noticeActive: Boolean(updated?.noticeActive),
      message: 'Global notice published successfully.',
    });
  } catch (error) {
    console.error('Save Global Notice Error:', error);
    return NextResponse.json(
      { error: 'Failed to save global notice.' },
      { status: 500 }
    );
  }
}
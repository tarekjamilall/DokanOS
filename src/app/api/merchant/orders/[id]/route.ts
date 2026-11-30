// src/app/api/merchant/orders/[id]/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyMerchantAccess(request.headers);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const body = await request.json();
    const { status, merchantNote, courierName, trackingCode, paymentStatus } = body;

    // অর্ডারটি এই মার্চেন্টের স্টোরের কিনা তা যাচাই করা
    const existingOrder = await auth.payload.findByID({
      collection: 'orders',
      id,
      overrideAccess: true,
    });

    if (!existingOrder) {
      return NextResponse.json({ error: 'অর্ডারটি পাওয়া যায়নি।' }, { status: 404 });
    }

    const orderTenantId =
      typeof existingOrder.tenant === 'object'
        ? existingOrder.tenant?.id
        : existingOrder.tenant;

    if (
      auth.user.role !== 'super-admin' &&
      String(orderTenantId) !== String(auth.tenant?.id)
    ) {
      return NextResponse.json(
        { error: 'অন্য স্টোরের অর্ডার পরিবর্তন করার অনুমতি নেই।' },
        { status: 403 }
      );
    }

    const updateData: any = {};
    if (status) updateData.orderStatus = status;
    if (merchantNote !== undefined) updateData.merchantNote = merchantNote;
    if (courierName) updateData.courierName = courierName;
    if (trackingCode) updateData.trackingCode = trackingCode;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const updatedOrder = await auth.payload.update({
      collection: 'orders',
      id,
      data: updateData,
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      order: updatedOrder,
      message: '🎉 অর্ডার স্ট্যাটাস ও নোট সফলভাবে আপডেট করা হয়েছে!',
    });
  } catch (error: any) {
    console.error('Order Update Error:', error);
    return NextResponse.json(
      { error: error.message || 'অর্ডার আপডেট করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
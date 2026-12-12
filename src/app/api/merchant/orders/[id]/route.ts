// src/app/api/merchant/orders/[id]/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';

const RESTORABLE_STATUSES = ['cancelled', 'refunded'];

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

    const existingOrder: any = await auth.payload.findByID({
      collection: 'orders',
      id,
      overrideAccess: true,
    });

    if (!existingOrder) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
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
        { error: 'Unauthorized to modify another store order.' },
        { status: 403 }
      );
    }

    const previousStatus = existingOrder.orderStatus;
    const updateData: any = {};
    if (status) updateData.orderStatus = status;
    if (merchantNote !== undefined) updateData.merchantNote = merchantNote;
    if (courierName) updateData.courierName = courierName;
    if (trackingCode !== undefined) updateData.trackingCode = trackingCode;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const updatedOrder = await auth.payload.update({
      collection: 'orders',
      id,
      data: updateData,
      overrideAccess: true,
    });

    // সক্রিয় স্ট্যাটাস থেকে cancelled/refunded-এ গেলে প্রোডাক্ট স্টক রি-স্টোর
    const shouldRestoreStock =
      status &&
      RESTORABLE_STATUSES.includes(status) &&
      !RESTORABLE_STATUSES.includes(previousStatus);

    if (shouldRestoreStock && Array.isArray(existingOrder.items)) {
      for (const item of existingOrder.items) {
        if (!item.product) continue;
        const productId = typeof item.product === 'object' ? item.product.id : item.product;
        const restoreQty = Number(item.quantity) || 1;

        try {
          const product: any = await auth.payload.findByID({
            collection: 'products',
            id: productId,
            overrideAccess: true,
          });

          if (product?.inventory?.manageStock) {
            const currentStock = Number(product.inventory?.stockQuantity ?? 0);
            const restoredStock = currentStock + restoreQty;

            await auth.payload.update({
              collection: 'products',
              id: productId,
              data: {
                inventory: {
                  ...product.inventory,
                  stockQuantity: restoredStock,
                  stockStatus: restoredStock > 0 ? 'in_stock' : 'out_of_stock',
                },
              },
              overrideAccess: true,
            });
          }
        } catch (err) {
          console.error(`Failed to restore stock for product ${productId}:`, err);
        }
      }
    }

    return NextResponse.json({
      success: true,
      order: updatedOrder,
      message: 'Order updated successfully!',
    });
  } catch (error: any) {
    console.error('Order Update Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update order.' },
      { status: 500 }
    );
  }
}
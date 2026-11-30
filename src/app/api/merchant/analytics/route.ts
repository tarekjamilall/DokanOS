// src/app/api/merchant/analytics/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');
    const range = searchParams.get('range') || '30d';

    if (!domain) {
      return NextResponse.json({ error: 'ডোমেইন প্যারামিটার আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant = auth.tenant;

    const ordersQuery = await auth.payload.find({
      collection: 'orders',
      where: { tenant: { equals: tenant.id } },
      limit: 500,
      overrideAccess: true,
    });

    const orders = ordersQuery.docs || [];

    const now = new Date();
    const startDate = new Date();
    if (range === 'today') {
      startDate.setHours(0, 0, 0, 0);
    } else if (range === '7d') {
      startDate.setDate(now.getDate() - 7);
    } else if (range === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    } else {
      startDate.setDate(now.getDate() - 30);
    }

    const filteredOrders = orders.filter((ord: any) => {
      const createdAt = new Date(ord.createdAt || ord.date || Date.now());
      return createdAt >= startDate;
    });

    let totalGMV = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;

    const paymentBreakdown = {
      COD: 0,
      bKash: 0,
      Nagad: 0,
      Card: 0,
    };

    const statusCounts: Record<string, number> = {
      pending: 0,
      processing: 0,
      'on-hold': 0,
      shipped: 0,
      completed: 0,
      cancelled: 0,
      refunded: 0,
    };

    const productSalesMap: Record<string, { name: string; qty: number; revenue: number }> = {};

    filteredOrders.forEach((ord: any) => {
      const amount = Number(ord.grandTotal || ord.total || ord.amount || 0);
      totalGMV += amount;

      const status = ord.orderStatus || ord.status || 'pending';
      if (statusCounts[status] !== undefined) {
        statusCounts[status] += 1;
      }

      if (status === 'completed') completedOrders += 1;
      if (status === 'cancelled') cancelledOrders += 1;

      const pmRaw = String(ord.paymentMethod || 'cod').toLowerCase();
      if (pmRaw === 'bkash') paymentBreakdown.bKash += amount;
      else if (pmRaw === 'nagad') paymentBreakdown.Nagad += amount;
      else if (pmRaw === 'card') paymentBreakdown.Card += amount;
      else paymentBreakdown.COD += amount;

      if (Array.isArray(ord.items)) {
        ord.items.forEach((item: any) => {
          const pName =
            (typeof item.product === 'object' ? item.product?.title : null) ||
            item.name ||
            'Unknown Product';
          const pQty = Number(item.quantity || 1);
          const pPrice = Number(item.unitPrice || item.price || 0);

          if (!productSalesMap[pName]) {
            productSalesMap[pName] = { name: pName, qty: 0, revenue: 0 };
          }
          productSalesMap[pName].qty += pQty;
          productSalesMap[pName].revenue += pQty * pPrice;
        });
      }
    });

    const totalOrdersCount = filteredOrders.length;
    const aov = totalOrdersCount > 0 ? Math.round(totalGMV / totalOrdersCount) : 0;
    const deliverySuccessRate =
      totalOrdersCount > 0 ? Math.round((completedOrders / totalOrdersCount) * 100) : 0;

    const topProducts = Object.values(productSalesMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return NextResponse.json({
      success: true,
      range,
      metrics: {
        totalGMV,
        totalOrdersCount,
        aov,
        completedOrders,
        cancelledOrders,
        deliverySuccessRate,
      },
      statusCounts,
      paymentBreakdown,
      topProducts,
    });
  } catch (error: any) {
    console.error('Analytics API Error:', error);
    return NextResponse.json({ error: 'অ্যানালিটিক্স ডাটা প্রসেস করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
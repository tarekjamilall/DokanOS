// src/app/api/super-admin/tenants/create/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
// 🌟 ফিক্স: src/payload.config.ts ফাইলের এক্স্যাক্ট রিলেটিভ পাথ
import configPromise from '../../../../../payload.config';
import { headers } from 'next/headers';

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config: configPromise });
    const headersList = await headers();
    
    // ১. সুপার এডমিন ভেরিফিকেশন
    const { user } = await payload.auth({ headers: headersList });
    if (!user || user.role !== 'super-admin') {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস (Unauthorized)' }, { status: 403 });
    }

    const body = await req.json();
    const { 
      storeName, 
      slug, 
      category, 
      ownerName, 
      ownerEmail, 
      ownerPhone, 
      password, 
      theme, 
      plan, 
      productLimit 
    } = body;

    // ২. ফিল্ড ভ্যালিডেশন
    if (!storeName || !slug || !ownerEmail || !password) {
      return NextResponse.json({ error: 'প্রয়োজনীয় ফিল্ডগুলো পূরণ করুন' }, { status: 400 });
    }

    // ৩. সাবডোমেইন ইউনিকনেস চেক
    const existingTenant = await payload.find({
      collection: 'tenants',
      where: { slug: { equals: slug.toLowerCase().trim() } },
      limit: 1,
    });

    if (existingTenant.docs.length > 0) {
      return NextResponse.json({ error: 'এই সাবডোমেইনটি ইতোমধ্যে ব্যবহৃত হচ্ছে' }, { status: 409 });
    }

    // ৪. ওনার ইউজার তৈরি বা লিংক করা
    let ownerUser;
    const existingUser = await payload.find({
      collection: 'users',
      where: { email: { equals: ownerEmail.toLowerCase().trim() } },
      limit: 1,
    });

    if (existingUser.docs.length > 0) {
      ownerUser = existingUser.docs[0];
    } else {
      ownerUser = await payload.create({
        collection: 'users',
        data: {
          name: ownerName,
          email: ownerEmail.toLowerCase().trim(),
          password: password,
          role: 'tenant-admin',
          phone: ownerPhone || '',
        } as any, // 👈 'as any' দিলে TypeScript আর 'name' নিয়ে কোনো অভিযোগ করবে না
      });
    }

    // ৫. টেন্যান্ট স্টোর প্রভিশন
    const newTenant = await payload.create({
      collection: 'tenants',
      data: {
        name: storeName,
        slug: slug.toLowerCase().trim(),
        owner: ownerUser.id,
        plan: plan || 'Pro',
        theme: theme || 'thm-fashion',
        productLimit: Number(productLimit) || 500,
        productCount: 0,
        status: 'active',
        category: category || 'general',
      } as any, // 🌟 'as any' দিয়ে টাইপ কনফ্লিক্ট বাইপাস করা হলো
    });

    return NextResponse.json({ 
      success: true, 
      message: 'স্টোর সফলভাবে তৈরি হয়েছে', 
      tenant: newTenant 
    });

  } catch (error: any) {
    console.error('Tenant Provisioning Error:', error);
    return NextResponse.json({ error: error.message || 'সার্ভার ইন্টারনাল এরর' }, { status: 500 });
  }
}
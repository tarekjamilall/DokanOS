// src/lib/auth/verifyMerchantAccess.ts
import { getPayload, BasePayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { getImpersonationSession } from '@/lib/auth/impersonation';

type VerifyResult =
  | {
      authorized: true;
      payload: BasePayload;
      user: any;
      tenant: any;
    }
  | {
      authorized: false;
      status: number;
      error: string;
    };

export async function verifyMerchantAccess(
  requestHeaders: Headers,
  domain?: string | null
): Promise<VerifyResult> {
  const payload = await getPayload({ config: configPromise });
  const { user } = await payload.auth({ headers: requestHeaders });

  if (!user) {
    return {
      authorized: false,
      status: 401,
      error: 'অননুমোদিত অ্যাক্সেস: অনুগ্রহ করে আগে লগইন করুন।',
    };
  }

  // ডোমেইন দেওয়া থাকলে টেন্যান্ট বের করা
  let tenant: any = null;
  if (domain) {
    tenant = await getTenantByDomain(payload, domain);
    if (!tenant) {
      return {
        authorized: false,
        status: 404,
        error: 'স্টোরটি খুঁজে পাওয়া যায়নি।',
      };
    }
  }

  // সুপার অ্যাডমিন সব স্টোরে অ্যাক্সেস পাবেন
  if (user.role === 'super-admin') {
    return { authorized: true, payload, user, tenant };
  }

  // ইম্পারসোনেশন সেশন চেক (সুপার অ্যাডমিন যদি মার্চেন্ট হিসেবে লগইন করেন)
  const impersonation = await getImpersonationSession();
  if (impersonation?.isImpersonating && tenant) {
    if (String(impersonation.targetTenantId) === String(tenant.id)) {
      return { authorized: true, payload, user, tenant };
    }
  }

  // মার্চেন্ট (tenant-admin) নিজের স্টোর ছাড়া অন্য স্টোরে ঢুকতে পারবেন না
  if (user.role === 'tenant-admin') {
    const userTenantId =
      typeof user.tenant === 'object' ? user.tenant?.id : user.tenant;

    if (!userTenantId) {
      return {
        authorized: false,
        status: 403,
        error: 'আপনার অ্যাকাউন্টের সাথে কোনো স্টোর যুক্ত নেই।',
      };
    }

    if (tenant && String(userTenantId) !== String(tenant.id)) {
      return {
        authorized: false,
        status: 403,
        error: 'আপনি অন্য স্টোরের ডাটা পরিবর্তন করতে পারবেন না।',
      };
    }

    // যদি domain না দেওয়া থাকে, তাহলে ইউজারের নিজের টেন্যান্ট লোড করা
    if (!tenant) {
      tenant = await payload.findByID({
        collection: 'tenants',
        id: String(userTenantId),
        overrideAccess: true,
      });
    }

    return { authorized: true, payload, user, tenant };
  }

  return {
    authorized: false,
    status: 403,
    error: 'এই পেজ বা API ব্যবহারের অনুমতি আপনার নেই।',
  };
}
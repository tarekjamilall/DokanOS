// src/collections/Users.ts
import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'role', 'tenant', 'createdAt'],
    hidden: ({ user }: any) => user?.role !== 'super-admin',
  },
  auth: {
    forgotPassword: {
      generateEmailHTML: async (args) => {
        const token = args?.token || '';
        const user: any = args?.user;
        const req = args?.req;

        const rawOrigin = req?.headers?.get('origin') || '';
        const hostHeader =
          req?.headers?.get('x-forwarded-host') ||
          req?.headers?.get('host') ||
          process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
          'localhost:3000';

        const isLocalHost =
          hostHeader.includes('localhost') ||
          hostHeader.includes('127.0.0.1') ||
          hostHeader.includes('0.0.0.0') ||
          rawOrigin.includes('localhost') ||
          rawOrigin.includes('127.0.0.1');

        let baseUrl = '';
        if (rawOrigin) {
          baseUrl = isLocalHost
            ? rawOrigin.replace(/^https:\/\//i, 'http://')
            : rawOrigin;
        } else {
          const proto = isLocalHost
            ? 'http'
            : req?.headers?.get('x-forwarded-proto') || 'https';
          baseUrl = `${proto}://${hostHeader}`;
        }
        baseUrl = baseUrl.replace(/\/+$/, '');

        const cleanHost = baseUrl
          .replace(/^https?:\/\//i, '')
          .split(':')[0]
          .toLowerCase();

        const isRootHost =
          cleanHost === 'localhost' ||
          cleanHost === '127.0.0.1' ||
          (process.env.NEXT_PUBLIC_ROOT_DOMAIN
            ? cleanHost === process.env.NEXT_PUBLIC_ROOT_DOMAIN.toLowerCase()
            : false);

        let resetUrl = `${baseUrl}/hq-vault-88/reset/${token}`;

        if (user?.role !== 'super-admin' && user?.tenant && req?.payload) {
          const tenantId =
            typeof user.tenant === 'object' ? user.tenant.id : user.tenant;
          try {
            const tenant: any = await req.payload.findByID({
              collection: 'tenants',
              id: String(tenantId),
              depth: 0,
              overrideAccess: true,
            });
            const slug = tenant?.slug;
            if (slug) {
              resetUrl = isRootHost
                ? `${baseUrl}/${slug}/login?token=${token}`
                : `${baseUrl}/login?token=${token}`;
            }
          } catch {
            // fallback to default URL
          }
        }

        return `
          <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="color: #8A1538; margin-bottom: 12px;">Password Reset Request</h2>
            <p style="color: #374151; font-size: 14px; line-height: 1.6;">
              We received a request to reset the password for your store dashboard. Click the button below to set a new password:
            </p>
            <div style="margin: 24px 0;">
              <a href="${resetUrl}" style="background-color: #8A1538; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p style="color: #6b7280; font-size: 12px;">
              If you did not request a password reset, you can safely ignore this email.
            </p>
          </div>
        `;
      },
    },
  },
  access: {
    admin: ({ req: { user } }) => user?.role === 'super-admin',
    create: ({ req: { user } }) => user?.role === 'super-admin',
    read: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.id) return { id: { equals: user.id } };
      return false;
    },
    update: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.id) return { id: { equals: user.id } };
      return false;
    },
    delete: ({ req: { user } }) => user?.role === 'super-admin',
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Super Admin (Platform Owner)', value: 'super-admin' },
        { label: 'Merchant Admin (Tenant Owner)', value: 'tenant-admin' },
      ],
      defaultValue: 'tenant-admin',
      required: true,
      label: 'User Role',
      access: {
        update: ({ req: { user } }) => user?.role === 'super-admin',
      },
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      label: 'Assigned Merchant Tenant',
      access: {
        update: ({ req: { user } }) => user?.role === 'super-admin',
      },
      admin: {
        condition: (data) => data?.role === 'tenant-admin',
        description: 'Which store this merchant has access to manage.',
      },
    },
  ],
};
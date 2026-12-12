// src/payload.config.ts
import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import path from 'path';
import { buildConfig } from 'payload';
import { fileURLToPath } from 'url';
import { s3Storage } from '@payloadcms/storage-s3';
import { Users } from './collections/Users';
import { Tenants } from './collections/Tenants';
import { Products } from './collections/Products';
import { Orders } from './collections/Orders';
import { Categories } from './collections/Categories';
import { Pages } from './collections/Pages';
import { Coupons } from './collections/Coupons';
import { Media } from './collections/Media';
import { Plans } from './collections/Plans';
import { PlatformDomains } from './collections/PlatformDomains';
import { Customers } from './collections/Customers';
import { Brands } from './collections/Brands';
import { AuditLogs } from './collections/AuditLogs';
import { ContactMessages } from './collections/ContactMessages';
import { GlobalSettings } from './globals/GlobalSettings';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
  },
  routes: {
    admin: '/hq-vault-88',
  },
  collections: [
    Users,
    Tenants,
    Products,
    Orders,
    Categories,
    Pages,
    Media,
    Coupons,
    Plans,
    PlatformDomains,
    Customers,
    Brands,
    AuditLogs,
    ContactMessages,
  ],
  globals: [GlobalSettings],
  plugins: [
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.R2_BUCKET || 'my-bucket',
      config: {
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
        region: 'auto',
        endpoint: process.env.R2_ENDPOINT || '',
      },
    }),
  ],
  email:
    process.env.SMTP_USER && process.env.SMTP_PASS
      ? nodemailerAdapter({
          defaultFromAddress: process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || '',
          defaultFromName: process.env.SMTP_FROM_NAME || 'DokanOS Support',
          transportOptions: {
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: Number(process.env.SMTP_PORT || 465),
            secure: Number(process.env.SMTP_PORT || 465) === 465,
            auth: {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
            },
          },
        })
      : undefined,
  editor: lexicalEditor({}),
  secret: process.env.PAYLOAD_SECRET || 'secret_key_placeholder',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
    transactionOptions: false,
  }),
});
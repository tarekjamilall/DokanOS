// src/lib/auth/customerAuth.ts
import { scryptSync, randomBytes, timingSafeEqual } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = new TextEncoder().encode(
  process.env.PAYLOAD_SECRET || 'super-secret-jwt-key-for-tenant-saas'
);

export const CUSTOMER_COOKIE_NAME = 'customer-token';

export function hashCustomerPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyCustomerPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return timingSafeEqual(keyBuffer, derivedBuffer);
}

export async function signCustomerToken(payload: {
  customerId: string;
  tenantId: string;
  phone: string;
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(JWT_SECRET);
}

export async function getAuthenticatedCustomer(tenantId: string): Promise<{
  customerId: string;
  tenantId: string;
  phone: string;
} | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (
      !payload.customerId ||
      !payload.tenantId ||
      String(payload.tenantId) !== String(tenantId)
    ) {
      return null;
    }

    return {
      customerId: String(payload.customerId),
      tenantId: String(payload.tenantId),
      phone: String(payload.phone || ''),
    };
  } catch {
    return null;
  }
}
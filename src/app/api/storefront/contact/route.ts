// src/app/api/storefront/contact/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

function stripHtmlAndSanitize(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>?/gm, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const limit = checkRateLimit(`contact:${ip}`, 3, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many messages sent. Please wait ${limit.retryAfterSec} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { domain, name, contact, subject, message, website } = body;

    // Honeypot অ্যান্টি-বট চেক (মানুষ এই অদৃশ্য ফিল্ড পূরণ করবে না)
    if (typeof website === 'string' && website.trim() !== '') {
      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been received.',
      });
    }

    if (typeof domain !== 'string' || !domain.trim()) {
      return NextResponse.json({ error: 'Store domain is required.' }, { status: 400 });
    }

    const cleanName = stripHtmlAndSanitize(name, 100);
    const cleanContact = stripHtmlAndSanitize(contact, 120);
    const cleanSubject = stripHtmlAndSanitize(subject, 150) || 'General Inquiry';
    const cleanMessage = stripHtmlAndSanitize(message, 1000);

    if (!cleanName || !cleanContact || !cleanMessage) {
      return NextResponse.json(
        { error: 'Name, phone/email, and message are required.' },
        { status: 400 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, domain.trim());

    if (!tenant) {
      return NextResponse.json({ error: 'Store not found.' }, { status: 404 });
    }

    await payload.create({
      collection: 'contact-messages',
      data: {
        senderName: cleanName,
        senderContact: cleanContact,
        subject: cleanSubject,
        message: cleanMessage,
        status: 'unread',
        tenant: tenant.id,
      },
      overrideAccess: true,
    });

    // মার্চেন্টের receiving email সেট করা থাকলে ও SMTP চালু থাকলে ফরওয়ার্ড করা
    const receivingEmail = tenant.contactReceivingEmail || tenant.merchantEmail;
    if (receivingEmail && typeof payload.sendEmail === 'function') {
      try {
        const isEmailContact = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact);
        await payload.sendEmail({
          to: String(receivingEmail),
          ...(isEmailContact ? { replyTo: cleanContact } : {}),
          subject: `[${tenant.name || domain}] New Contact Message: ${cleanSubject}`,
          html: `
            <div style="font-family: sans-serif; max-width: 560px; padding: 20px; border: 1px solid #e5e7eb; border-radius: 10px;">
              <h3 style="color: #8A1538; margin-top: 0;">New Customer Inquiry</h3>
              <p><strong>Store:</strong> ${tenant.name || domain}</p>
              <p><strong>From:</strong> ${cleanName} (${cleanContact})</p>
              <p><strong>Subject:</strong> ${cleanSubject}</p>
              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
              <p style="white-space: pre-wrap; color: #374151;">${cleanMessage}</p>
            </div>
          `,
        });
      } catch (mailErr) {
        console.warn('Contact form email forwarding warning:', mailErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Your message has been sent successfully!',
    });
  } catch (error) {
    console.error('Contact Form Error:', error);
    return NextResponse.json(
      { error: 'Failed to send message. Please try again.' },
      { status: 500 }
    );
  }
}
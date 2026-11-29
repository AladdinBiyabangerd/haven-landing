export const prerender = false

import type { APIRoute } from 'astro'
import nodemailer from 'nodemailer'
import { isLocale, type Locale } from '@/i18n/config'
import { SITE } from '@/lib/site'
import { parseContactPhone } from '@/lib/format'
import path from 'node:path'
import {
  buildCustomerAutoReply,
  buildOwnerEmail,
  EMAIL_LOGO_CID,
  isContactHeardFrom,
  isContactVenueType,
  type ContactHeardFrom,
  type ContactIntent,
  type ContactPayload,
  type ContactVenueType,
} from '@/lib/contactMail'
import {
  isContactPlanId,
  type BillingPeriod,
  type ContactPlanId,
} from '@/lib/venueOffers'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      Allow: 'POST, OPTIONS',
    },
  })
}

function readEnv(...names: string[]): string {
  const meta = import.meta.env as Record<string, string | undefined>
  for (const name of names) {
    const fromMeta = meta[name]
    const fromProcess = typeof process !== 'undefined' ? process.env[name] : undefined
    const value = String(fromMeta ?? fromProcess ?? '').trim()
    if (value) return value
  }
  return ''
}

function parseCount(raw: unknown): number | undefined | 'invalid' {
  const value = String(raw ?? '').trim()
  if (!value) return undefined
  if (!/^\d+$/.test(value)) return 'invalid'
  const n = Number(value)
  if (n < 1 || n > 99999) return 'invalid'
  return n
}

function parseBody(raw: unknown): ContactPayload | null {
  if (!raw || typeof raw !== 'object') return null
  const data = raw as Record<string, unknown>
  const name = String(data.name ?? '').trim()
  const emailRaw = String(data.email ?? '').trim().toLowerCase()
  const phone = parseContactPhone(data.phone)
  const venue = String(data.venue ?? '').trim()
  const venueTypeRaw = String(data.venueType ?? '').trim()
  if (venueTypeRaw && !isContactVenueType(venueTypeRaw)) return null
  const venueType: ContactVenueType | undefined = isContactVenueType(venueTypeRaw)
    ? venueTypeRaw
    : undefined
  const message = String(data.message ?? '').trim()
  const localeRaw = String(data.locale ?? 'az').trim()
  const locale: Locale = isLocale(localeRaw) ? localeRaw : 'az'
  const intentRaw = String(data.intent ?? 'demo').trim()
  const intent: ContactIntent = intentRaw === 'custom' ? 'custom' : 'demo'
  const planRaw = String(data.plan ?? '').trim()
  const plan: ContactPlanId | undefined = isContactPlanId(planRaw) ? planRaw : undefined
  const periodRaw = String(data.period ?? '').trim()
  if (periodRaw && periodRaw !== 'monthly' && periodRaw !== 'annual') return null
  const period: BillingPeriod | undefined =
    periodRaw === 'monthly' || periodRaw === 'annual' ? periodRaw : undefined
  const venuesCount = parseCount(data.venuesCount)
  const staffCount = parseCount(data.staffCount)
  const reservationsPerMonth = parseCount(data.reservationsPerMonth)
  const heardFromRaw = String(data.heardFrom ?? '').trim()
  if (heardFromRaw && !isContactHeardFrom(heardFromRaw)) return null
  const heardFrom: ContactHeardFrom | undefined = isContactHeardFrom(heardFromRaw)
    ? heardFromRaw
    : undefined

  if (!name || name.length > 120) return null
  if (emailRaw && (emailRaw.length > 200 || !EMAIL_RE.test(emailRaw))) return null
  if (phone === 'invalid') return null
  const email = emailRaw
  if (!email && !phone) return null
  if (venue.length > 200) return null
  if (message.length > 5000 || (intent === 'custom' && !message)) return null
  if (String(data.company ?? '').trim()) return null
  if (venuesCount === 'invalid' || staffCount === 'invalid' || reservationsPerMonth === 'invalid') {
    return null
  }
  if (intent === 'custom' && (venuesCount === undefined || staffCount === undefined || reservationsPerMonth === undefined)) {
    return null
  }

  return {
    name,
    email,
    phone: phone ?? '',
    venue,
    venueType,
    message,
    locale,
    intent,
    plan,
    period,
    venuesCount,
    staffCount,
    reservationsPerMonth,
    heardFrom,
  }
}


function logoAttachment() {
  const logoPath = path.join(process.cwd(), 'public', 'email-logo.png')
  return {
    filename: 'heselo-logo.png',
    path: logoPath,
    cid: EMAIL_LOGO_CID,
    contentDisposition: 'inline' as const,
  }
}

async function handlePost(request: Request): Promise<Response> {
  const contentType = request.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    return json(415, { ok: false, error: 'unsupported_media' })
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return json(400, { ok: false, error: 'invalid_json' })
  }

  const payload = parseBody(raw)
  if (!payload) {
    return json(400, { ok: false, error: 'invalid_payload' })
  }

  const smtpUser = readEnv('HESELO_SMTP_USER', 'SMTP_USER') || SITE.contactEmail
  const smtpPass = readEnv('HESELO_SMTP_PASS', 'SMTP_PASS').replaceAll(' ', '')
  // FROM must match the SMTP mailbox (Gmail). Lead alerts go to NOTIFY (personal inbox).
  const fromAddress =
    readEnv('HESELO_CONTACT_FROM_EMAIL', 'CONTACT_FROM_EMAIL') || smtpUser || SITE.contactEmail
  const notifyTo =
    readEnv('HESELO_CONTACT_NOTIFY_EMAIL', 'CONTACT_NOTIFY_EMAIL') || SITE.notifyEmail

  if (!smtpPass) {
    console.error('[contact] HESELO_SMTP_PASS is missing')
    return json(500, { ok: false, error: 'mail_not_configured' })
  }

  const transporter = nodemailer.createTransport({
    host: readEnv('HESELO_SMTP_HOST', 'SMTP_HOST') || 'smtp.gmail.com',
    port: Number(readEnv('HESELO_SMTP_PORT', 'SMTP_PORT') || 465),
    secure: (readEnv('HESELO_SMTP_SECURE', 'SMTP_SECURE') || 'true') === 'true',
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  })

  const owner = buildOwnerEmail(payload)
  const autoReply = buildCustomerAutoReply(payload)
  const from = `"Heselo" <${fromAddress}>`

  try {
    const attachments = [logoAttachment()]

    await transporter.sendMail({
      from,
      to: notifyTo,
      replyTo: fromAddress,
      subject: owner.subject,
      text: owner.text,
      html: owner.html,
      attachments,
    })

    if (payload.email) {
      await transporter.sendMail({
        from,
        to: payload.email,
        replyTo: fromAddress,
        subject: autoReply.subject,
        text: autoReply.text,
        html: autoReply.html,
        attachments,
      })
    }
  } catch (error) {
    console.error('[contact] send failed', error)
    return json(502, { ok: false, error: 'send_failed' })
  }

  return json(200, { ok: true })
}

export const ALL: APIRoute = async ({ request }) => {
  const method = request.method.toUpperCase()

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        Allow: 'POST, OPTIONS',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
      },
    })
  }

  if (method === 'POST') {
    return handlePost(request)
  }

  // Browser address-bar hits are GET — explain instead of a bare 405.
  if (method === 'GET') {
    return json(200, {
      ok: true,
      endpoint: '/api/contact/',
      usage:
        'Send POST with JSON: { name, phone?, email?, venue, venueType?, message?, locale, intent?, plan?, period?, venuesCount?, staffCount?, reservationsPerMonth?, heardFrom? } — phone or email required, message required for custom quotes',
    })
  }

  return json(405, { ok: false, error: 'method_not_allowed', method })
}

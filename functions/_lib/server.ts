/**
 * Shared helpers for the Cloudflare Pages Functions in /functions/api.
 * Secrets are set in the Cloudflare Pages dashboard, never in browser code.
 */
import { getCatalogItem } from '../../src/data/catalog';

export interface Env {
  RAZORPAY_KEY_ID: string;
  RAZORPAY_KEY_SECRET: string;
  RAZORPAY_WEBHOOK_SECRET: string;
  SUPABASE_URL: string;
  /** Service role key: server only. It bypasses row level security. */
  SUPABASE_SERVICE_ROLE_KEY: string;
  RESEND_API_KEY?: string;
  /** For example: PlacementOS <orders@yourdomain.in> (domain verified in Resend). */
  EMAIL_FROM?: string;
  /** Public site address, for example https://yourdomain.in */
  SITE_URL: string;
}

export interface Ctx {
  request: Request;
  env: Env;
}

export interface OrderRow {
  id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  status: 'created' | 'paid' | 'refunded' | 'failed';
  email: string;
  name: string;
  book_ids: string[];
  amount_paise: number;
  access_token_hash: string;
  email_sent: boolean;
}

/**
 * Returns a 503 response when a secret the endpoint needs is not set, so a
 * missing key can never be mistaken for a valid one (for example an empty
 * webhook secret). Returns null when everything is configured.
 */
export function missingConfig(env: Env, keys: (keyof Env)[]) {
  const missing = keys.filter((k) => !env[k] || String(env[k]).trim() === '');
  if (missing.length === 0) return null;
  console.error(`Missing settings: ${missing.join(', ')}`);
  return json({ error: 'Payments are not switched on yet. Please try again later.' }, 503);
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const enc = new TextEncoder();
const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

export async function hmacSha256Hex(secret: string, message: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

export async function sha256Hex(message: string) {
  return toHex(await crypto.subtle.digest('SHA-256', enc.encode(message)));
}

/** Constant-time comparison so signatures can't be guessed byte by byte. */
export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

/* ---------- Razorpay ---------- */

export async function razorpay(env: Env, path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    ...init,
    headers: {
      authorization: `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`,
      'content-type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const data = (await res.json()) as Record<string, any>;
  if (!res.ok) throw new Error(`Razorpay ${path} failed: ${data?.error?.description || res.status}`);
  return data;
}

/* ---------- Supabase (REST, service role) ---------- */

export async function db(env: Env, path: string, init: RequestInit = {}) {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
      prefer: 'return=representation',
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Database ${path} failed: ${res.status} ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export async function getOrder(env: Env, razorpayOrderId: string): Promise<OrderRow | null> {
  const rows = (await db(env, `orders?razorpay_order_id=eq.${encodeURIComponent(razorpayOrderId)}&select=*`, {
    method: 'GET',
  })) as OrderRow[];
  return rows[0] ?? null;
}

/** Marks an order paid once. Returns the order whether or not this call changed it. */
export async function markPaid(env: Env, razorpayOrderId: string, paymentId: string) {
  await db(env, `orders?razorpay_order_id=eq.${encodeURIComponent(razorpayOrderId)}&status=eq.created`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'paid', razorpay_payment_id: paymentId, paid_at: new Date().toISOString() }),
  });
  return getOrder(env, razorpayOrderId);
}

/**
 * Checks a Razorpay payment against our order and captures it if it is only
 * authorized. Returns the captured payment, or an error message.
 */
export async function confirmPayment(
  env: Env,
  order: OrderRow,
  paymentId: string
): Promise<{ ok: true; payment: Record<string, any> } | { ok: false; status: number; error: string }> {
  let payment = await razorpay(env, `payments/${encodeURIComponent(paymentId)}`, { method: 'GET' });
  if (
    payment.order_id !== order.razorpay_order_id ||
    payment.amount !== order.amount_paise ||
    payment.currency !== 'INR'
  ) {
    return { ok: false, status: 400, error: 'Payment does not match this order.' };
  }
  if (payment.status === 'authorized') {
    payment = await razorpay(env, `payments/${encodeURIComponent(paymentId)}/capture`, {
      method: 'POST',
      body: JSON.stringify({ amount: order.amount_paise, currency: 'INR' }),
    });
  }
  if (payment.status !== 'captured') {
    return { ok: false, status: 402, error: 'Payment is not complete yet. If money left your account, email us.' };
  }
  return { ok: true, payment };
}

/* ---------- Downloads ---------- */

/** Download links for a paid order, valid for one hour. */
export async function downloadLinks(env: Env, order: OrderRow) {
  const items = [];
  for (const id of order.book_ids) {
    const book = getCatalogItem(id);
    if (!book) continue;
    const objectPath = book.pdfPath.split('/').map(encodeURIComponent).join('/');
    const res = await fetch(`${env.SUPABASE_URL}/storage/v1/object/sign/books/${objectPath}`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ expiresIn: 3600 }),
    });
    if (!res.ok) throw new Error(`Could not sign ${book.pdfPath}: ${res.status}`);
    const { signedURL } = (await res.json()) as { signedURL: string };
    items.push({ id: book.id, title: book.title, url: `${env.SUPABASE_URL}/storage/v1${signedURL}` });
  }
  return items;
}

/* ---------- Receipt email ---------- */

/**
 * Sends the receipt with a fresh library link, once per order. A new access
 * token is made here, so the link in the email always works.
 */
export async function sendReceiptOnce(env: Env, razorpayOrderId: string) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return;
  const token = randomToken();
  // Claim the email: only one caller (browser check or webhook) gets the row back.
  const claimed = (await db(
    env,
    `orders?razorpay_order_id=eq.${encodeURIComponent(razorpayOrderId)}&status=eq.paid&email_sent=eq.false`,
    { method: 'PATCH', body: JSON.stringify({ email_sent: true, access_token_hash: await sha256Hex(token) }) }
  )) as OrderRow[];
  const order = claimed?.[0];
  if (!order) return;

  const titles = order.book_ids.map((id) => getCatalogItem(id)?.title).filter(Boolean);
  const link = `${env.SITE_URL}/library?order=${encodeURIComponent(razorpayOrderId)}&token=${token}`;
  const rupees = (order.amount_paise / 100).toFixed(2);
  const html = `<p>Hi ${escapeHtml(order.name)},</p>
<p>Thanks for your order. You paid Rs ${rupees} for:</p>
<ul>${titles.map((t) => `<li>${escapeHtml(String(t))}</li>`).join('')}</ul>
<p><a href="${link}">Open your library to download your PDFs</a>. Keep this email: the link gives you fresh downloads whenever you need them.</p>
<p>Order ID: ${escapeHtml(razorpayOrderId)}</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [order.email], subject: 'Your PlacementOS books', html }),
  });
  if (!res.ok) {
    // Let a later attempt (webhook retry) try again.
    await db(env, `orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ email_sent: false }) });
    throw new Error(`Email failed: ${res.status}`);
  }
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

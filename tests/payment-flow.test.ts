/**
 * End-to-end checks of the payment and download server code, with Razorpay,
 * Supabase and Resend replaced by in-memory fakes. Run with: npm test
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';

import { BUNDLE_BOOK_IDS, CATALOG, quote } from '../src/data/catalog';
import { onRequestPost as createOrder } from '../functions/api/create-order';
import { onRequestPost as verifyPayment } from '../functions/api/verify-payment';
import { onRequestPost as webhook } from '../functions/api/razorpay-webhook';
import { onRequestGet as library } from '../functions/api/library';
import type { Env } from '../functions/_lib/server';

const env: Env = {
  RAZORPAY_KEY_ID: 'rzp_test_key',
  RAZORPAY_KEY_SECRET: 'test_key_secret',
  RAZORPAY_WEBHOOK_SECRET: 'test_webhook_secret',
  SUPABASE_URL: 'https://db.example.test',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_test',
  RESEND_API_KEY: 'resend_test',
  EMAIL_FROM: 'PlacementOS <orders@example.test>',
  SITE_URL: 'https://shop.example.test',
};

/* ---------------- fakes ---------------- */

type Row = Record<string, any>;
let orders: Row[];
let rzpOrders: Map<string, Row>;
let payments: Map<string, Row>;
let signCalls: string[];
let emails: Row[];
let nextId: number;

function filterRows(params: URLSearchParams) {
  return orders.filter((row) =>
    [...params.entries()].every(([k, v]) => (k === 'select' ? true : v.startsWith('eq.') ? String(row[k]) === v.slice(3) : true))
  );
}

const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  const url = new URL(String(input));
  const method = (init.method || 'GET').toUpperCase();
  const body = init.body ? JSON.parse(String(init.body)) : undefined;
  const headers = new Headers(init.headers);

  if (url.host === 'api.razorpay.com') {
    const auth = headers.get('authorization');
    if (auth !== `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`) return reply({ error: {} }, 401);
    const path = url.pathname.replace('/v1/', '');
    if (path === 'orders' && method === 'POST') {
      const o = { id: `order_${++nextId}`, amount: body.amount, currency: body.currency };
      rzpOrders.set(o.id, o);
      return reply(o);
    }
    const m = path.match(/^payments\/([^/]+)(\/capture)?$/);
    if (m) {
      const p = payments.get(decodeURIComponent(m[1]));
      if (!p) return reply({ error: { description: 'not found' } }, 404);
      if (m[2]) p.status = 'captured';
      return reply(p);
    }
  }

  if (url.host === 'db.example.test' && url.pathname === '/rest/v1/orders') {
    assert.equal(headers.get('authorization'), `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`);
    if (method === 'GET') return reply(filterRows(url.searchParams));
    if (method === 'POST') {
      if (orders.some((r) => r.razorpay_order_id === body.razorpay_order_id)) return reply({}, 409);
      const row = { id: `uuid_${++nextId}`, email_sent: false, razorpay_payment_id: null, ...body };
      orders.push(row);
      return reply([row], 201);
    }
    if (method === 'PATCH') {
      const rows = filterRows(url.searchParams);
      if (body.razorpay_payment_id && orders.some((r) => r.razorpay_payment_id === body.razorpay_payment_id && !rows.includes(r)))
        return reply({ message: 'duplicate payment id' }, 409);
      rows.forEach((r) => Object.assign(r, body));
      return reply(rows);
    }
  }

  if (url.host === 'db.example.test' && url.pathname.startsWith('/storage/v1/object/sign/books/')) {
    const objectPath = url.pathname.replace('/storage/v1/object/sign/books/', '');
    signCalls.push(objectPath);
    return reply({ signedURL: `/object/sign/books/${objectPath}?token=signed_${signCalls.length}` });
  }

  if (url.host === 'api.resend.com') {
    emails.push(body);
    return reply({ id: 'email_1' });
  }

  throw new Error(`Unexpected fetch: ${method} ${url}`);
}) as typeof fetch;

/* ---------------- helpers ---------------- */

const post = (path: string, data: unknown, extraHeaders: Record<string, string> = {}) =>
  new Request(`https://shop.example.test${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...extraHeaders },
    body: typeof data === 'string' ? data : JSON.stringify(data),
  });

const sign = (orderId: string, paymentId: string, secret = env.RAZORPAY_KEY_SECRET) =>
  createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');

const buyer = { name: 'Asha', email: 'asha@example.test', phone: '9999999999' };

async function startOrder(bookIds: string[] = [...BUNDLE_BOOK_IDS]) {
  const res = await createOrder({ request: post('/api/create-order', { bookIds, ...buyer }), env });
  assert.equal(res.status, 200, await res.clone().text());
  return (await res.json()) as { orderId: string; amount: number };
}

function pay(orderId: string, status = 'captured', overrides: Row = {}) {
  const o = rzpOrders.get(orderId)!;
  const id = `pay_${++nextId}`;
  payments.set(id, { id, order_id: orderId, amount: o.amount, currency: 'INR', status, ...overrides });
  return id;
}

const verify = (orderId: string, paymentId: string, signature = sign(orderId, paymentId)) =>
  verifyPayment({
    request: post('/api/verify-payment', {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    }),
    env,
  });

const webhookCall = (event: unknown, secret = env.RAZORPAY_WEBHOOK_SECRET) => {
  const raw = JSON.stringify(event);
  const sig = createHmac('sha256', secret).update(raw).digest('hex');
  return webhook({ request: post('/api/razorpay-webhook', raw, { 'x-razorpay-signature': sig }), env });
};

const libraryCall = (order: string, token: string) =>
  library({
    request: new Request(`https://shop.example.test/api/library?order=${encodeURIComponent(order)}&token=${encodeURIComponent(token)}`),
    env,
  });

const tokenFromEmail = () => {
  const html = String(emails.at(-1)?.html || '');
  const m = html.match(/token=([0-9a-f]+)/);
  assert.ok(m, 'receipt email has a library link');
  return m![1];
};

beforeEach(() => {
  orders = [];
  rzpOrders = new Map();
  payments = new Map();
  signCalls = [];
  emails = [];
  nextId = 0;
  CATALOG.forEach((b) => (b.available = true));
});

/* ---------------- cart and price ---------------- */

test('price: duplicates and unknown ids are ignored, the three placement books cost the bundle price', () => {
  assert.equal(quote(['aptitude-pack', 'aptitude-pack', 'nope']).total, 149);
  assert.equal(quote([...BUNDLE_BOOK_IDS]).total, 299);
  assert.equal(quote([]).items.length, 0);
});

test('price: other books are added at their own price on top of the bundle', () => {
  const extra = CATALOG.find((b) => !BUNDLE_BOOK_IDS.includes(b.id))!;
  assert.equal(quote([...BUNDLE_BOOK_IDS, extra.id]).total, 299 + extra.price);
  const all = quote(CATALOG.map((b) => b.id));
  const extrasTotal = CATALOG.filter((b) => !BUNDLE_BOOK_IDS.includes(b.id)).reduce((t, b) => t + b.price, 0);
  assert.equal(all.total, 299 + extrasTotal);
});

test('create-order: server sets the price, ignoring anything the browser sends', async () => {
  const res = await createOrder({
    request: post('/api/create-order', { bookIds: [...BUNDLE_BOOK_IDS], amount: 1, price: 1, ...buyer }),
    env,
  });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.amount, 29900);
  assert.equal(rzpOrders.get(data.orderId)!.amount, 29900);
  assert.equal(orders[0].status, 'created');
  assert.equal(signCalls.length, 0, 'no download link is made when an order starts');
});

test('create-order: refuses books that are not available yet', async () => {
  CATALOG[0].available = false;
  const res = await createOrder({ request: post('/api/create-order', { bookIds: [CATALOG[0].id], ...buyer }), env });
  assert.equal(res.status, 400);
  assert.equal(rzpOrders.size, 0);
});

test('create-order: refuses an empty cart, a bad email and oversized input', async () => {
  for (const bad of [
    { bookIds: [], ...buyer },
    { bookIds: ['aptitude-pack'], ...buyer, email: 'not-an-email' },
    { bookIds: Array(50).fill('aptitude-pack'), ...buyer },
  ]) {
    const res = await createOrder({ request: post('/api/create-order', bad), env });
    assert.equal(res.status, 400);
  }
});

/* ---------------- no download before payment ---------------- */

test('verify: a forged signature gets nothing', async () => {
  const { orderId } = await startOrder();
  const paymentId = pay(orderId);
  const res = await verify(orderId, paymentId, 'f'.repeat(64));
  assert.equal(res.status, 400);
  assert.equal(signCalls.length, 0);
  assert.equal(orders[0].status, 'created');
});

test('verify: a signature made with the wrong secret gets nothing', async () => {
  const { orderId } = await startOrder();
  const paymentId = pay(orderId);
  const res = await verify(orderId, paymentId, sign(orderId, paymentId, 'guess'));
  assert.equal(res.status, 400);
  assert.equal(signCalls.length, 0);
});

test('verify: an unpaid (failed) payment gets nothing', async () => {
  const { orderId } = await startOrder();
  const paymentId = pay(orderId, 'failed');
  const res = await verify(orderId, paymentId);
  assert.equal(res.status, 402);
  assert.equal(signCalls.length, 0);
  assert.equal(orders[0].status, 'created');
});

test('verify: a smaller payment, or one for another order, gets nothing', async () => {
  const { orderId } = await startOrder();
  const cheap = pay(orderId, 'captured', { amount: 100 });
  assert.equal((await verify(orderId, cheap)).status, 400);

  const other = await startOrder(['interview-answers-pack']);
  const otherPayment = pay(other.orderId);
  // Payment really belongs to the cheap order, presented against the expensive one.
  assert.equal((await verify(orderId, otherPayment)).status, 400);

  const usd = pay(orderId, 'captured', { currency: 'USD' });
  assert.equal((await verify(orderId, usd)).status, 400);
  assert.equal(signCalls.length, 0);
});

test('verify: a real captured payment unlocks exactly the books bought', async () => {
  const { orderId } = await startOrder(['coding-round-pack']);
  const paymentId = pay(orderId);
  const res = await verify(orderId, paymentId);
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.deepEqual(data.items.map((i: Row) => i.id), ['coding-round-pack']);
  assert.match(data.items[0].url, /^https:\/\/db\.example\.test\/storage\/v1\/object\/sign\/books\/coding-round-pack\.pdf\?token=/);
  assert.equal(orders[0].status, 'paid');
  assert.equal(emails.length, 1, 'one receipt email');
});

test('verify: an authorized payment is captured before unlocking', async () => {
  const { orderId } = await startOrder();
  const paymentId = pay(orderId, 'authorized');
  const res = await verify(orderId, paymentId);
  assert.equal(res.status, 200);
  assert.equal(payments.get(paymentId)!.status, 'captured');
});

test('verify: a paid order does not unlock with a different payment', async () => {
  const { orderId } = await startOrder();
  const real = pay(orderId);
  assert.equal((await verify(orderId, real)).status, 200);
  const another = pay(orderId);
  const res = await verify(orderId, another);
  assert.equal(res.status, 400);
});

test('verify: calling twice sends one email and keeps the order paid once', async () => {
  const { orderId } = await startOrder();
  const paymentId = pay(orderId);
  await verify(orderId, paymentId);
  const again = await verify(orderId, paymentId);
  assert.equal(again.status, 200);
  assert.equal(emails.length, 1);
});

/* ---------------- library link ---------------- */

test('library: wrong token, guessed token and unpaid order all get nothing', async () => {
  const { orderId } = await startOrder();
  assert.equal((await libraryCall(orderId, 'a'.repeat(64))).status, 404);
  assert.equal((await libraryCall('order_404', 'a'.repeat(64))).status, 404);
  assert.equal((await libraryCall(orderId, '')).status, 400);
  assert.equal(signCalls.length, 0);
});

test('library: the emailed link works after payment and stops after a refund', async () => {
  const { orderId } = await startOrder();
  const paymentId = pay(orderId);
  await verify(orderId, paymentId);
  const token = tokenFromEmail();
  const ok = await libraryCall(orderId, token);
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).items.length, 3);

  const refunded = await webhookCall({ event: 'refund.processed', payload: { refund: { entity: { payment_id: paymentId } } } });
  assert.equal(refunded.status, 200);
  assert.equal(orders[0].status, 'refunded');
  assert.equal((await libraryCall(orderId, token)).status, 410);
  assert.equal((await verify(orderId, paymentId)).status, 410);
});

/* ---------------- webhook ---------------- */

test('webhook: a bad signature is refused and changes nothing', async () => {
  const { orderId } = await startOrder();
  const paymentId = pay(orderId);
  const event = { event: 'payment.captured', payload: { payment: { entity: payments.get(paymentId) } } };
  const res = await webhookCall(event, 'wrong-secret');
  assert.equal(res.status, 400);
  assert.equal(orders[0].status, 'created');
});

test('webhook: a fake event body cannot mark an order paid', async () => {
  const { orderId } = await startOrder();
  // Event claims a captured payment that Razorpay has never seen.
  const event = {
    event: 'payment.captured',
    payload: { payment: { entity: { id: 'pay_fake', order_id: orderId, amount: 29900, currency: 'INR' } } },
  };
  const res = await webhookCall(event);
  assert.equal(res.status, 500, 'Razorpay lookup fails, so it is retried and nothing is unlocked');
  assert.equal(orders[0].status, 'created');
});

test('webhook: records a payment when the student closed the page, and emails the library link', async () => {
  const { orderId } = await startOrder();
  const paymentId = pay(orderId, 'authorized');
  const res = await webhookCall({ event: 'payment.authorized', payload: { payment: { entity: payments.get(paymentId) } } });
  assert.equal(res.status, 200);
  assert.equal(orders[0].status, 'paid');
  assert.equal(payments.get(paymentId)!.status, 'captured');
  assert.equal((await libraryCall(orderId, tokenFromEmail())).status, 200);
});

/* ---------------- missing settings ---------------- */

test('every endpoint refuses to run without its secrets', async () => {
  const empty = { ...env, RAZORPAY_KEY_SECRET: '', RAZORPAY_WEBHOOK_SECRET: '', SUPABASE_SERVICE_ROLE_KEY: '' };
  const calls = [
    createOrder({ request: post('/api/create-order', { bookIds: ['aptitude-pack'], ...buyer }), env: empty }),
    verifyPayment({ request: post('/api/verify-payment', { razorpay_order_id: 'o', razorpay_payment_id: 'p', razorpay_signature: 's' }), env: empty }),
    webhook({ request: post('/api/razorpay-webhook', '{}', { 'x-razorpay-signature': 'x' }), env: empty }),
    library({ request: new Request('https://shop.example.test/api/library?order=o&token=t'), env: empty }),
  ];
  for (const res of await Promise.all(calls)) assert.equal(res.status, 503);
});

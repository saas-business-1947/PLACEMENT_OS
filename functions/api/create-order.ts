import { CATALOG, quote } from '../../src/data/catalog';
import { Ctx, db, json, missingConfig, razorpay, randomToken, sha256Hex } from '../_lib/server';

/**
 * POST /api/create-order  { bookIds: string[], name, email, phone? }
 * The price is worked out here from catalog.ts, never taken from the browser.
 */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const notReady = missingConfig(env, ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
  if (notReady) return notReady;

  let body: { bookIds?: unknown; name?: unknown; email?: unknown; phone?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  const rawIds = Array.isArray(body.bookIds) ? body.bookIds : [];
  if (rawIds.length > CATALOG.length * 2) return json({ error: 'Invalid request.' }, 400);
  const bookIds = rawIds.filter((x): x is string => typeof x === 'string');
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : '';
  const phone = typeof body.phone === 'string' ? body.phone.replace(/[^\d+ -]/g, '').trim().slice(0, 20) : '';

  if (!name) return json({ error: 'Please enter your name.' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Please enter a valid email address.' }, 400);

  const priceQuote = quote(bookIds);
  if (priceQuote.items.length === 0) return json({ error: 'Your cart is empty.' }, 400);
  const unavailable = priceQuote.items.filter((b) => !b.available);
  if (unavailable.length) {
    return json({ error: `${unavailable.map((b) => b.title).join(', ')} is not available yet.` }, 400);
  }

  const amountPaise = priceQuote.total * 100;
  const ids = priceQuote.items.map((b) => b.id);

  try {
    const rzpOrder = await razorpay(env, 'orders', {
      method: 'POST',
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `pos_${Date.now()}`,
        notes: { book_ids: ids.join(',') },
      }),
    });

    // Placeholder hash: the real library token is made when the receipt is emailed.
    await db(env, 'orders', {
      method: 'POST',
      body: JSON.stringify({
        razorpay_order_id: rzpOrder.id,
        status: 'created',
        name,
        email,
        phone: phone || null,
        book_ids: ids,
        amount_paise: amountPaise,
        access_token_hash: await sha256Hex(randomToken()),
      }),
    });

    return json({
      keyId: env.RAZORPAY_KEY_ID,
      orderId: rzpOrder.id,
      amount: amountPaise,
      currency: 'INR',
    });
  } catch (err) {
    console.error(err);
    return json({ error: 'Could not start the payment. Please try again in a minute.' }, 502);
  }
};

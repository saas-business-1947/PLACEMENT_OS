import {
  Ctx,
  downloadLinks,
  getOrder,
  hmacSha256Hex,
  json,
  markPaid,
  razorpay,
  safeEqual,
  sendReceiptOnce,
} from '../_lib/server';

/**
 * POST /api/verify-payment
 * { razorpay_order_id, razorpay_payment_id, razorpay_signature } from Razorpay Checkout.
 * Downloads are unlocked only after the signature checks out and Razorpay
 * confirms the payment is captured for the full amount.
 */
export const onRequestPost = async ({ request, env }: Ctx) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  const orderId = String(body.razorpay_order_id || '');
  const paymentId = String(body.razorpay_payment_id || '');
  const signature = String(body.razorpay_signature || '');
  if (!orderId || !paymentId || !signature) return json({ error: 'Missing payment details.' }, 400);

  const expected = await hmacSha256Hex(env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`);
  if (!safeEqual(expected, signature)) return json({ error: 'Payment could not be verified.' }, 400);

  try {
    let order = await getOrder(env, orderId);
    if (!order) return json({ error: 'Order not found.' }, 404);

    if (order.status !== 'paid') {
      let payment = await razorpay(env, `payments/${encodeURIComponent(paymentId)}`, { method: 'GET' });
      if (payment.order_id !== orderId || payment.amount !== order.amount_paise) {
        return json({ error: 'Payment does not match this order.' }, 400);
      }
      if (payment.status === 'authorized') {
        payment = await razorpay(env, `payments/${encodeURIComponent(paymentId)}/capture`, {
          method: 'POST',
          body: JSON.stringify({ amount: order.amount_paise, currency: 'INR' }),
        });
      }
      if (payment.status !== 'captured') {
        return json({ error: 'Payment is not complete yet. If money left your account, email us.' }, 402);
      }
      order = await markPaid(env, orderId, paymentId);
      if (!order || order.status !== 'paid') return json({ error: 'Could not update the order.' }, 500);
    }

    try {
      await sendReceiptOnce(env, orderId);
    } catch (e) {
      console.error(e);
    }

    return json({ orderId, items: await downloadLinks(env, order) });
  } catch (err) {
    console.error(err);
    return json({ error: 'Something went wrong. If you were charged, email us with your order ID.' }, 500);
  }
};

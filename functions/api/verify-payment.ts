import {
  Ctx,
  confirmPayment,
  downloadLinks,
  getOrder,
  hmacSha256Hex,
  json,
  markPaid,
  missingConfig,
  safeEqual,
  sendReceiptOnce,
} from '../_lib/server';

/**
 * POST /api/verify-payment
 * { razorpay_order_id, razorpay_payment_id, razorpay_signature } from Razorpay Checkout.
 * Downloads are unlocked only after the signature checks out and Razorpay
 * itself confirms the payment is captured, in rupees, for the full amount.
 */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const notReady = missingConfig(env, ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
  if (notReady) return notReady;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  const orderId = typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id : '';
  const paymentId = typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id : '';
  const signature = typeof body.razorpay_signature === 'string' ? body.razorpay_signature : '';
  if (!orderId || !paymentId || !signature) return json({ error: 'Missing payment details.' }, 400);

  const expected = await hmacSha256Hex(env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`);
  if (!safeEqual(expected, signature)) return json({ error: 'Payment could not be verified.' }, 400);

  try {
    let order = await getOrder(env, orderId);
    if (!order) return json({ error: 'Order not found.' }, 404);
    if (order.status === 'refunded') return json({ error: 'This order was refunded.' }, 410);

    if (order.status !== 'paid') {
      const check = await confirmPayment(env, order, paymentId);
      if (!check.ok) return json({ error: check.error }, check.status);
      order = await markPaid(env, orderId, paymentId);
      if (!order || order.status !== 'paid') return json({ error: 'Could not update the order.' }, 500);
    } else if (order.razorpay_payment_id !== paymentId) {
      // A paid order only unlocks with the payment that paid for it.
      return json({ error: 'Payment does not match this order.' }, 400);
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

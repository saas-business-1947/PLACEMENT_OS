import { Ctx, confirmPayment, db, getOrder, hmacSha256Hex, json, markPaid, missingConfig, safeEqual, sendReceiptOnce } from '../_lib/server';

/**
 * POST /api/razorpay-webhook
 * Set this URL in Razorpay Dashboard > Webhooks with the events
 * payment.authorized, payment.captured and refund.processed. It records
 * payments even when the student closes the browser before the page confirms.
 */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const notReady = missingConfig(env, [
    'RAZORPAY_KEY_ID',
    'RAZORPAY_KEY_SECRET',
    'RAZORPAY_WEBHOOK_SECRET',
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
  ]);
  if (notReady) return notReady;

  const raw = await request.text();
  const signature = request.headers.get('x-razorpay-signature') || '';
  const expected = await hmacSha256Hex(env.RAZORPAY_WEBHOOK_SECRET, raw);
  if (!safeEqual(expected, signature)) return json({ error: 'Bad signature' }, 400);

  let event: { event?: string; payload?: Record<string, any> };
  try {
    event = JSON.parse(raw);
  } catch {
    return json({ error: 'Invalid body' }, 400);
  }

  try {
    if (event.event === 'payment.authorized' || event.event === 'payment.captured') {
      const payment = event.payload?.payment?.entity;
      const order = payment?.order_id ? await getOrder(env, payment.order_id) : null;
      if (order && order.status === 'created') {
        // Ask Razorpay directly rather than trusting the event body, and capture if needed.
        const check = await confirmPayment(env, order, String(payment.id));
        if (check.ok) {
          await markPaid(env, order.razorpay_order_id, String(payment.id));
          await sendReceiptOnce(env, order.razorpay_order_id);
        }
      } else if (order && order.status === 'paid') {
        await sendReceiptOnce(env, order.razorpay_order_id);
      }
    } else if (event.event === 'refund.processed') {
      const paymentId = event.payload?.refund?.entity?.payment_id;
      if (paymentId) {
        await db(env, `orders?razorpay_payment_id=eq.${encodeURIComponent(paymentId)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'refunded' }),
        });
      }
    }
  } catch (err) {
    console.error(err);
    // A non-2xx status makes Razorpay retry later.
    return json({ error: 'Temporary failure' }, 500);
  }
  return json({ ok: true });
};

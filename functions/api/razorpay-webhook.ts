import { Ctx, getOrder, hmacSha256Hex, json, markPaid, safeEqual, sendReceiptOnce, db } from '../_lib/server';

/**
 * POST /api/razorpay-webhook
 * Set this URL in Razorpay Dashboard > Webhooks with the events
 * payment.captured and refund.processed. It records payments even when the
 * student closes the browser before the page confirms.
 */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const raw = await request.text();
  const signature = request.headers.get('x-razorpay-signature') || '';
  const expected = await hmacSha256Hex(env.RAZORPAY_WEBHOOK_SECRET, raw);
  if (!safeEqual(expected, signature)) return json({ error: 'Bad signature' }, 400);

  const event = JSON.parse(raw) as { event: string; payload: Record<string, any> };

  try {
    if (event.event === 'payment.captured') {
      const payment = event.payload.payment?.entity;
      const order = payment?.order_id ? await getOrder(env, payment.order_id) : null;
      if (order && payment.amount === order.amount_paise) {
        await markPaid(env, order.razorpay_order_id, payment.id);
        await sendReceiptOnce(env, order.razorpay_order_id);
      }
    } else if (event.event === 'refund.processed') {
      const paymentId = event.payload.refund?.entity?.payment_id;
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

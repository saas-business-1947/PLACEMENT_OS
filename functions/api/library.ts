import { Ctx, downloadLinks, getOrder, json, missingConfig, safeEqual, sha256Hex } from '../_lib/server';

/** GET /api/library?order=...&token=...  (link from the receipt email) */
export const onRequestGet = async ({ request, env }: Ctx) => {
  const notReady = missingConfig(env, ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
  if (notReady) return notReady;

  const url = new URL(request.url);
  const orderId = url.searchParams.get('order') || '';
  const token = url.searchParams.get('token') || '';
  if (!orderId || !token || token.length > 128) return json({ error: 'This link is incomplete.' }, 400);

  try {
    const order = await getOrder(env, orderId);
    if (!order || !safeEqual(order.access_token_hash, await sha256Hex(token))) {
      return json({ error: 'This link is not valid.' }, 404);
    }
    if (order.status === 'refunded') return json({ error: 'This order was refunded.' }, 410);
    if (order.status !== 'paid') return json({ error: 'This order has not been paid yet.' }, 402);
    return json({ items: await downloadLinks(env, order) });
  } catch (err) {
    console.error(err);
    return json({ error: 'Could not load your library. Please try again.' }, 500);
  }
};

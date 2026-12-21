/**
 * Waiting-list sign-ups for placementos-waitinglist.pages.dev.
 *
 * The browser never talks to Supabase. This route checks the request, then
 * calls the database function join_waitlist with a private key that only this
 * server holds, so nobody can fill the table by calling Supabase directly.
 * The database also limits each visitor to 8 attempts an hour.
 *
 * Settings (Cloudflare Pages, placementos-waitinglist project):
 *   SUPABASE_URL, SUPABASE_ANON_KEY (publishable key), WAITLIST_KEY (secret),
 *   ALLOWED_ORIGIN (https://placementos-waitinglist.pages.dev)
 */
interface WaitlistEnv {
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  WAITLIST_KEY?: string;
  ALLOWED_ORIGIN?: string;
}

interface WaitlistCtx {
  request: Request;
  env: WaitlistEnv;
}

const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

const reply = (data: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': cache },
  });

const ready = (env: WaitlistEnv) =>
  Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY && env.WAITLIST_KEY && env.ALLOWED_ORIGIN);

const rpc = (env: WaitlistEnv, name: string, body: unknown) =>
  fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_ANON_KEY as string,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });

/** GET /api/waitlist -> { count } */
export const onRequestGet = async ({ env }: WaitlistCtx) => {
  if (!ready(env)) return reply({ error: 'The waiting list is not open yet.' }, 503);
  try {
    const res = await rpc(env, 'waitlist_count', {});
    if (!res.ok) return reply({ count: null });
    const n = Number(await res.json());
    return reply({ count: Number.isFinite(n) ? n : null }, 200, 'public, max-age=60');
  } catch {
    return reply({ count: null });
  }
};

/** POST /api/waitlist  { email, source?, website?, t? } */
export const onRequestPost = async ({ request, env }: WaitlistCtx) => {
  if (!ready(env)) return reply({ error: 'The waiting list is not open yet.' }, 503);

  // Only our own page may post here.
  if (request.headers.get('origin') !== env.ALLOWED_ORIGIN) {
    return reply({ error: 'Not allowed.' }, 403);
  }
  if (!(request.headers.get('content-type') || '').includes('application/json')) {
    return reply({ error: 'Send JSON.' }, 415);
  }
  const length = Number(request.headers.get('content-length') || '0');
  if (length > 2048) return reply({ error: 'Too large.' }, 413);

  let body: { email?: unknown; source?: unknown; website?: unknown; t?: unknown };
  try {
    const text = await request.text();
    if (text.length > 2048) return reply({ error: 'Too large.' }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ error: 'Bad request.' }, 400);
  }

  // Bots fill the hidden field or post instantly: answer as if it worked, save nothing.
  const elapsed = Number(body.t);
  if ((typeof body.website === 'string' && body.website.trim() !== '') || !Number.isFinite(elapsed) || elapsed < 1200) {
    return reply({ ok: true });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length < 6 || email.length > 254 || !EMAIL_RE.test(email)) {
    return reply({ error: 'invalid_email' }, 400);
  }
  const source = typeof body.source === 'string' ? body.source.slice(0, 40) : 'waitlist';

  try {
    const res = await rpc(env, 'join_waitlist', {
      p_email: email,
      p_source: source,
      p_key: env.WAITLIST_KEY,
      p_ip: request.headers.get('cf-connecting-ip') || '',
    });
    if (!res.ok) {
      console.error('join_waitlist failed', res.status);
      return reply({ error: 'failed' }, 500);
    }
    const result = await res.json();
    if (result === 'ok') return reply({ ok: true });
    if (result === 'invalid') return reply({ error: 'invalid_email' }, 400);
    if (result === 'rate_limited') return reply({ error: 'rate_limited' }, 429);
    return reply({ error: 'failed' }, 500);
  } catch (err) {
    console.error(err);
    return reply({ error: 'failed' }, 500);
  }
};

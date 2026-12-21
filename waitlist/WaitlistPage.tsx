import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { SHOW_COUNT_FROM, STORE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './config';

/* ---------- the opening line ---------- */

type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'chip'; label: string; spine: string };

const SCRIPT: Segment[] = [
  { kind: 'text', text: 'Walk into placement season with ' },
  { kind: 'chip', label: 'aptitude', spine: '#FFD23F' },
  { kind: 'text', text: ' ' },
  { kind: 'chip', label: 'coding', spine: '#0E0E10' },
  { kind: 'text', text: ' and ' },
  { kind: 'chip', label: 'interviews', spine: '#EF4B33' },
  { kind: 'text', text: ' already crossed off.' },
];

const TYPE_MS = 38;
const CHIP_IN_MS = 260;
const CHIP_TICK_MS = 420;
const HOLD_MS = 1300;

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** How much of the script is showing: segment index, characters typed, and which chips are ticked. */
function useScript(skip: boolean) {
  const [seg, setSeg] = useState(0);
  const [chars, setChars] = useState(0);
  const [ticked, setTicked] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (skip) {
      setSeg(SCRIPT.length);
      setTicked(SCRIPT.map((_, i) => i));
      setDone(true);
      return;
    }
    if (seg >= SCRIPT.length) {
      const t = setTimeout(() => setDone(true), HOLD_MS);
      return () => clearTimeout(t);
    }
    const s = SCRIPT[seg];
    if (s.kind === 'text') {
      if (chars < s.text.length) {
        const t = setTimeout(() => setChars((c) => c + 1), TYPE_MS);
        return () => clearTimeout(t);
      }
      setSeg((i) => i + 1);
      setChars(0);
      return;
    }
    const tick = setTimeout(() => setTicked((list) => [...list, seg]), CHIP_TICK_MS);
    const next = setTimeout(() => setSeg((i) => i + 1), CHIP_IN_MS + CHIP_TICK_MS);
    return () => {
      clearTimeout(tick);
      clearTimeout(next);
    };
  }, [seg, chars, skip]);

  return { seg, chars, ticked, done };
}

const Chip = ({ label, spine, ticked }: { label: string; spine: string; ticked: boolean }) => (
  <motion.span
    initial={{ opacity: 0, y: 6, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
    className="relative inline-flex items-center gap-2 rounded-[10px] bg-paper-deep pl-1.5 pr-3 py-0.5 align-baseline shadow-[inset_0_0_0_1px_rgba(29,27,23,0.08)]"
  >
    {/* a tiny book spine in the book's own colour */}
    <span className="block h-[0.9em] w-[0.32em] rounded-[2px]" style={{ backgroundColor: spine }} />
    <span className="relative">
      <span className={ticked ? 'text-ink-soft/70 transition-colors duration-300' : ''}>{label}</span>
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: ticked ? 1 : 0 }}
        transition={{ duration: 0.32, ease: [0.65, 0, 0.35, 1] }}
        className="absolute left-0 right-0 top-[55%] h-[2px] origin-left rounded-full bg-clay"
      />
    </span>
    <AnimatePresence>
      {ticked && (
        <motion.span
          initial={{ scale: 0, rotate: -25 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 18 }}
          className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-clay text-paper shadow-sm"
        >
          <Check className="h-3 w-3" strokeWidth={3} />
        </motion.span>
      )}
    </AnimatePresence>
  </motion.span>
);

const OpeningLine = ({ seg, chars, ticked }: { seg: number; chars: number; ticked: number[] }) => (
  <p className="font-serif text-[clamp(26px,5.4vw,46px)] leading-[1.45] tracking-[-0.01em] text-ink">
    {SCRIPT.map((s, i) => {
      if (i > seg) return null;
      if (s.kind === 'text') {
        const shown = i < seg ? s.text : s.text.slice(0, chars);
        return <span key={i}>{shown}</span>;
      }
      return <Chip key={i} label={s.label} spine={s.spine} ticked={ticked.includes(i)} />;
    })}
    {seg < SCRIPT.length && <span className="caret" aria-hidden="true" />}
  </p>
);

/* ---------- the wordmark ---------- */

const SpineMark = () => (
  <span className="inline-flex items-end gap-[4px]" aria-hidden="true">
    {['#FFD23F', '#0E0E10', '#EF4B33'].map((c, i) => (
      <motion.span
        key={c}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: 0.08 * i, type: 'spring', stiffness: 380, damping: 22 }}
        className="block w-[9px] origin-bottom rounded-[2px]"
        style={{ backgroundColor: c, height: [30, 36, 27][i] }}
      />
    ))}
  </span>
);

/* ---------- sign-up ---------- */

type Status = 'idle' | 'sending' | 'joined' | 'error';

const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

const headers = {
  apikey: SUPABASE_PUBLISHABLE_KEY,
  'Content-Type': 'application/json',
};

/** Where the visitor came from, from ?ref=... in the link (for example a WhatsApp group). */
function sourceFromUrl() {
  const ref = new URLSearchParams(window.location.search).get('ref') || '';
  const clean = ref.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
  return clean ? `waitlist-${clean}` : 'waitlist';
}

async function fetchCount(): Promise<number | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/waitlist_count`, {
      method: 'POST',
      headers,
      body: '{}',
    });
    if (!res.ok) return null;
    const n = Number(await res.json());
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

async function join(email: string): Promise<'joined' | 'invalid' | 'failed'> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/waitlist`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=minimal' },
      body: JSON.stringify({ email, source: sourceFromUrl() }),
    });
    // 409 means the email is already on the list: that's a success for the student.
    if (res.ok || res.status === 409) return 'joined';
    if (res.status === 400) return 'invalid';
    return 'failed';
  } catch {
    return 'failed';
  }
}

const SignUp = ({ count, onJoined }: { count: number | null; onJoined: () => void }) => {
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const shownAt = useRef(Date.now());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean) || clean.length > 254) {
      setStatus('error');
      setMessage("That email doesn't look right. Try again?");
      return;
    }
    // Bots fill the hidden field or submit instantly: show success, save nothing.
    if (trap || Date.now() - shownAt.current < 1200) {
      setStatus('joined');
      return;
    }
    setStatus('sending');
    const result = await join(clean);
    if (result === 'joined') {
      setStatus('joined');
      onJoined();
    } else {
      setStatus('error');
      setMessage(
        result === 'invalid'
          ? "That email doesn't look right. Try again?"
          : 'Something went wrong on our side. Please try again in a minute.',
      );
    }
  };

  return (
    <div className="w-full max-w-[440px]">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'joined' ? (
          <motion.div
            key="joined"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 rounded-full bg-ink py-3 pl-3 pr-5 text-paper"
            role="status"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-clay">
              <Check className="h-4 w-4" strokeWidth={3} />
            </span>
            <span className="text-[15px] font-medium">You're on the list. We'll email you the day sales open.</span>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={submit}
            noValidate
            exit={{ opacity: 0, y: -6 }}
            className="group flex items-center rounded-full bg-paper-deep p-1.5 shadow-[inset_0_0_0_1px_rgba(29,27,23,0.08)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-clay)] transition-shadow"
          >
            <label htmlFor="wl-email" className="sr-only">Email address</label>
            <input
              id="wl-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@college.edu"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-[15px] text-ink placeholder:text-ink-soft/60 outline-none"
            />
            {/* hidden from people, tempting to bots */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
              aria-hidden="true"
            />
            <button
              type="submit"
              disabled={status === 'sending'}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-clay px-5 py-2.5 text-[15px] font-semibold text-paper transition hover:bg-clay-deep active:scale-[0.98] disabled:opacity-70"
            >
              {status === 'sending' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Join the waitlist
                  <ArrowRight className="h-4 w-4 transition-transform group-focus-within:translate-x-0.5" />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <p className="mt-3.5 min-h-[20px] text-center text-[13px] text-ink-soft" aria-live="polite">
        {status === 'error' ? (
          <span className="text-clay-deep">{message}</span>
        ) : status === 'joined' ? (
          <a href={STORE_URL} className="underline decoration-rule underline-offset-4 hover:text-ink">
            Read a free sample chapter while you wait
          </a>
        ) : count !== null && count >= SHOW_COUNT_FROM ? (
          <>
            Sales open soon. <b className="font-semibold text-ink">{count.toLocaleString('en-IN')} students</b> are
            waiting already.
          </>
        ) : (
          <>Sales open soon. We'll email you once, the day they do.</>
        )}
      </p>
    </div>
  );
};

/* ---------- page ---------- */

export const WaitlistPage = () => {
  const [skip, setSkip] = useState(() => reducedMotion() || sessionStorage.getItem('wl-seen') === '1');
  const { seg, chars, ticked, done } = useScript(skip);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetchCount().then(setCount);
  }, []);

  useEffect(() => {
    if (done) sessionStorage.setItem('wl-seen', '1');
  }, [done]);

  return (
    <div
      className="paper-grain relative flex min-h-[100svh] flex-col"
      onClick={() => !done && setSkip(true)}
    >
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key="line"
              exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: 'easeIn' }}
              className="w-full max-w-[640px]"
            >
              <OpeningLine seg={seg} chars={chars} ticked={ticked} />
              <p className="mt-8 text-[12px] uppercase tracking-[0.18em] text-ink-soft/60">Tap anywhere to skip</p>
            </motion.div>
          ) : (
            <motion.div
              key="final"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="flex w-full flex-col items-center text-center"
            >
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-end gap-3 font-serif text-[clamp(40px,8vw,64px)] font-semibold leading-none tracking-[-0.025em]"
              >
                <SpineMark />
                <span>
                  Placement<span className="text-clay">OS</span>
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.5 }}
                className="mt-5 max-w-[30ch] text-[16px] leading-relaxed text-ink-soft"
              >
                Ten e-books for the rounds between you and your first offer.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-9 flex w-full justify-center"
              >
                <SignUp count={count} onJoined={() => setCount((n) => (n === null ? n : n + 1))} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {done && (
        <footer className="pb-6 text-center text-[12px] text-ink-soft/70">
          <a href={`${STORE_URL}/privacy`} className="hover:text-ink">Privacy</a>
          <span className="mx-2">·</span>
          <a href={STORE_URL} className="hover:text-ink">See the books</a>
        </footer>
      )}
    </div>
  );
};

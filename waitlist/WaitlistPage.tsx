import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { SHOW_COUNT_FROM, STORE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './config';

/* ---------- the opening sequence ----------
   1. A sentence types out, with three topics as chips holding empty boxes.
   2. It starts to end on "still to do", has second thoughts and deletes it.
   3. The boxes tick one by one and the line ends on "sorted."
   4. The whole line erases, the brand name types in its place, and the
      sign-up slides in underneath. */

type Segment = { kind: 'text'; text: string } | { kind: 'chip'; label: string };

const BASE: Segment[] = [
  { kind: 'text', text: 'Walk into placement season with ' },
  { kind: 'chip', label: 'aptitude' },
  { kind: 'text', text: ', ' },
  { kind: 'chip', label: 'coding' },
  { kind: 'text', text: ' and ' },
  { kind: 'chip', label: 'interviews' },
];
const DOUBT = ' still to do';
const ENDING = ' sorted.';
const BRAND = 'PlacementOS';
const BRAND_SPLIT = 9; // "Placement" + "OS" in clay

/** Every character and chip of BASE, in order, so typing and erasing can count them. */
const UNITS = BASE.flatMap((seg, s) =>
  seg.kind === 'text' ? [...seg.text].map(() => ({ s, chip: false })) : [{ s, chip: true }],
);
const CHIP_SEGMENTS = BASE.map((seg, i) => (seg.kind === 'chip' ? i : -1)).filter((i) => i >= 0);

type Phase = 'line' | 'brand' | 'final';

interface SequenceState {
  phase: Phase;
  units: number; // how much of BASE shows
  tail: string; // text typed after BASE
  ticked: number; // how many chips are ticked
  brand: number; // characters of BRAND typed
}

const FINAL: SequenceState = { phase: 'final', units: 0, tail: '', ticked: 3, brand: BRAND.length };

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function useSequence(skip: boolean) {
  const [st, setSt] = useState<SequenceState>(
    skip ? FINAL : { phase: 'line', units: 0, tail: '', ticked: 0, brand: 0 },
  );

  useEffect(() => {
    if (skip) {
      setSt(FINAL);
      return;
    }
    let stop = false;
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const set = (patch: Partial<SequenceState>) => !stop && setSt((s) => ({ ...s, ...patch }));
    // A little human unevenness in the typing.
    const key = (base: number) => base + Math.random() * base * 0.8;

    (async () => {
      await sleep(500);
      for (let i = 1; i <= UNITS.length && !stop; i++) {
        set({ units: i });
        await sleep(UNITS[i - 1].chip ? 320 : key(34));
      }
      await sleep(280);
      for (let i = 1; i <= DOUBT.length && !stop; i++) {
        set({ tail: DOUBT.slice(0, i) });
        await sleep(key(42));
      }
      await sleep(650);
      for (let i = DOUBT.length - 1; i >= 0 && !stop; i--) {
        set({ tail: DOUBT.slice(0, i) });
        await sleep(28);
      }
      await sleep(220);
      for (let k = 1; k <= CHIP_SEGMENTS.length && !stop; k++) {
        set({ ticked: k });
        await sleep(300);
      }
      for (let i = 1; i <= ENDING.length && !stop; i++) {
        set({ tail: ENDING.slice(0, i) });
        await sleep(key(40));
      }
      await sleep(1100);
      for (let i = ENDING.length - 1; i >= 0 && !stop; i--) {
        set({ tail: ENDING.slice(0, i) });
        await sleep(12);
      }
      for (let i = UNITS.length - 1; i >= 0 && !stop; i--) {
        set({ units: i });
        await sleep(UNITS[i].chip ? 60 : 10);
      }
      await sleep(260);
      set({ phase: 'brand' });
      for (let i = 1; i <= BRAND.length && !stop; i++) {
        set({ brand: i });
        await sleep(key(62));
      }
      await sleep(550);
      set({ phase: 'final' });
    })();

    return () => {
      stop = true;
    };
  }, [skip]);

  return st;
}

const Chip = ({ label, ticked }: { label: string; ticked: boolean }) => (
  <motion.span
    initial={{ opacity: 0, scale: 0.85, y: 4 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.85 }}
    transition={{ type: 'spring', stiffness: 460, damping: 28 }}
    className="inline-flex items-center gap-2 rounded-[12px] bg-paper-deep px-2 py-0.5 align-baseline shadow-[inset_0_0_0_1px_rgba(29,27,23,0.07)]"
  >
    <motion.span
      animate={{
        backgroundColor: ticked ? 'var(--color-clay)' : 'rgba(0,0,0,0)',
        borderColor: ticked ? 'var(--color-clay)' : 'rgba(29,27,23,0.55)',
        scale: ticked ? [1, 1.18, 1] : 1,
      }}
      transition={{ duration: 0.32, ease: [0.34, 1.56, 0.64, 1] }}
      className="grid h-[0.78em] w-[0.78em] shrink-0 place-items-center rounded-[0.22em] border-[1.5px]"
    >
      <AnimatePresence>
        {ticked && (
          <motion.svg
            viewBox="0 0 12 12"
            className="h-[70%] w-[70%] text-paper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.path
              d="M2.5 6.2 L5 8.6 L9.6 3.6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25, delay: 0.06 }}
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </motion.span>
    <motion.span animate={{ color: ticked ? 'rgba(87,82,74,0.7)' : 'var(--color-ink)' }} transition={{ duration: 0.3 }}>
      {label}
    </motion.span>
  </motion.span>
);

const Line = ({ st }: { st: SequenceState }) => {
  const shown = UNITS.slice(0, st.units);
  const tickedSet = new Set(CHIP_SEGMENTS.slice(0, st.ticked));
  return (
    <p className="font-serif text-[clamp(26px,5.4vw,46px)] leading-[1.5] tracking-[-0.01em] text-ink">
      {BASE.map((seg, i) => {
        const count = shown.filter((u) => u.s === i).length;
        if (count === 0) return null;
        if (seg.kind === 'text') return <span key={i}>{seg.text.slice(0, count)}</span>;
        return <Chip key={i} label={seg.label} ticked={tickedSet.has(i)} />;
      })}
      <span>
        {st.tail.endsWith('.') ? (
          <>
            {st.tail.slice(0, -1)}
            <span className="text-clay">.</span>
          </>
        ) : (
          st.tail
        )}
      </span>
      <span className="caret" aria-hidden="true" />
    </p>
  );
};

/* ---------- the wordmark ---------- */

const SpineMark = () => (
  <span className="inline-flex items-end gap-[4px]" aria-hidden="true">
    {['#FFD23F', '#0E0E10', '#EF4B33'].map((c, i) => (
      <motion.span
        key={c}
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: 1 }}
        transition={{ delay: 0.06 * i, type: 'spring', stiffness: 380, damping: 22 }}
        className="block w-[9px] origin-bottom rounded-[2px]"
        style={{ backgroundColor: c, height: [30, 36, 27][i] }}
      />
    ))}
  </span>
);

const Brand = ({ typed, final }: { typed: number; final: boolean }) => (
  <motion.h1
    layout
    transition={{ layout: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
    className="flex items-end gap-3 font-serif text-[clamp(40px,8vw,64px)] font-semibold leading-none tracking-[-0.025em]"
    aria-label={BRAND}
  >
    {final && <SpineMark />}
    <span>
      {BRAND.slice(0, Math.min(typed, BRAND_SPLIT))}
      <span className="text-clay">{typed > BRAND_SPLIT ? BRAND.slice(BRAND_SPLIT, typed) : ''}</span>
      {!final && <span className="caret" aria-hidden="true" />}
    </span>
  </motion.h1>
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

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
});

export const WaitlistPage = () => {
  const [skip, setSkip] = useState(() => reducedMotion() || sessionStorage.getItem('wl-seen') === '1');
  const st = useSequence(skip);
  const [count, setCount] = useState<number | null>(null);
  const final = st.phase === 'final';

  useEffect(() => {
    fetchCount().then(setCount);
  }, []);

  useEffect(() => {
    if (final) sessionStorage.setItem('wl-seen', '1');
  }, [final]);

  return (
    <div className="paper-grain relative flex min-h-[100svh] flex-col" onClick={() => !final && setSkip(true)}>
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        {st.phase === 'line' ? (
          <div className="w-full max-w-[640px]">
            <Line st={st} />
          </div>
        ) : (
          <motion.div layout className="flex w-full flex-col items-center text-center">
            <Brand typed={st.brand} final={final} />
            {final && (
              <>
                <motion.p {...rise(0.15)} className="mt-5 max-w-[30ch] text-[16px] leading-relaxed text-ink-soft">
                  Ten e-books for the rounds between you and your first offer.
                </motion.p>
                <motion.div {...rise(0.28)} className="mt-9 flex w-full justify-center">
                  <SignUp count={count} onJoined={() => setCount((n) => (n === null ? n : n + 1))} />
                </motion.div>
              </>
            )}
          </motion.div>
        )}
      </main>

      {final ? (
        <motion.footer {...rise(0.45)} className="pb-6 text-center text-[12px] text-ink-soft/70">
          <a href={`${STORE_URL}/privacy`} className="hover:text-ink">Privacy</a>
          <span className="mx-2">·</span>
          <a href={STORE_URL} className="hover:text-ink">See the books</a>
        </motion.footer>
      ) : (
        <p className="pb-6 text-center text-[11px] uppercase tracking-[0.18em] text-ink-soft/50">Tap anywhere to skip</p>
      )}
    </div>
  );
};

import { BUSINESS } from '../src/config/business';

const hasEmail = !BUSINESS.supportEmail.startsWith('TODO');

export const PrivacyPage = () => (
  <div className="paper-grain min-h-[100svh] px-6 py-16">
    <article className="mx-auto max-w-[620px] text-[15px] leading-relaxed text-ink-soft">
      <a href="/" className="text-[13px] text-ink-soft hover:text-ink">← Back to the waiting list</a>
      <h1 className="mt-6 font-serif text-[36px] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Waiting list privacy
      </h1>
      <p className="mt-2 text-[13px]">Last updated {BUSINESS.lastUpdated}</p>

      <h2 className="mt-8 font-serif text-[20px] font-semibold text-ink">What we keep</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>Your email address.</li>
        <li>Which link you came from, if the link had a tag (for example a college group).</li>
        <li>When you joined.</li>
      </ul>
      <p className="mt-3">
        To stop automated sign-ups, we also keep a scrambled code made from your internet address. It can't be
        turned back into the address, and we only use it to limit how often one connection can sign up.
      </p>

      <h2 className="mt-8 font-serif text-[20px] font-semibold text-ink">Why</h2>
      <p className="mt-2">
        Only to email you when {BUSINESS.brand} sales open. We don't sell or share your email, and we don't send
        anything else unless you ask.
      </p>

      <h2 className="mt-8 font-serif text-[20px] font-semibold text-ink">Where it's stored</h2>
      <p className="mt-2">
        In a private database run by Supabase. This website can add your email to the list, but it can't read the
        list back.
      </p>

      <h2 className="mt-8 font-serif text-[20px] font-semibold text-ink">Leaving the list</h2>
      <p className="mt-2">
        {hasEmail ? (
          <>
            Email <a className="text-ink underline" href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>{' '}
            and we'll remove you.
          </>
        ) : (
          <>Reply to the email we send you and we'll remove you.</>
        )}
      </p>
    </article>
  </div>
);

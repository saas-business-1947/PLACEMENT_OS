import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Book } from '../data/books';
import { accentOf } from './Book3D';

interface StudentGuidanceSectionProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
}

const ROUNDS: { bookId: string; round: string; problem: string }[] = [
  {
    bookId: 'aptitude-pack',
    round: 'The online test',
    problem: 'Most applicants are filtered out here, before anyone reads a resume. Speed and accuracy decide it.',
  },
  {
    bookId: 'coding-round-pack',
    round: 'The coding round',
    problem: 'You can solve problems at home, then freeze when the timer and the hidden test cases are real.',
  },
  {
    bookId: 'interview-answers-pack',
    round: 'The interview',
    problem: '"Tell me about yourself" and your final-year project, explained clearly instead of from memory.',
  },
];

const STEPS = [
  { n: '01', title: 'Pay by UPI or card', body: 'Checkout runs through Razorpay. The price you see is the price you pay.' },
  { n: '02', title: 'Download on screen', body: 'Your PDF links appear as soon as the payment is confirmed.' },
  { n: '03', title: 'Keep your library link', body: 'We email a receipt with a link, so you can download again later.' },
];

export const StudentGuidanceSection: React.FC<StudentGuidanceSectionProps> = ({ books, onSelectBook }) => {
  return (
    <section id="solutions" className="scroll-mt-24 py-20 md:py-28 border-b border-rule/70 dark:border-stone-800">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="grid md:grid-cols-12 gap-10">
          <div className="md:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-clay dark:text-orange-300 mb-4">Where to start</p>
            <h2 className="font-editorial text-4xl font-medium tracking-[-0.015em] text-ink dark:text-stone-50">
              Which round worries you?
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft dark:text-stone-400">
              Fresher hiring usually comes down to the same three rounds. Start with the one you're least ready for.
            </p>
          </div>

          <ol className="md:col-span-8 border-t border-ink/80 dark:border-stone-600">
            {ROUNDS.map((r, i) => {
              const book = books.find((b) => b.id === r.bookId);
              if (!book) return null;
              return (
                <li key={r.bookId} className="border-b border-rule dark:border-stone-800">
                  <button
                    onClick={() => onSelectBook(book)}
                    className="group w-full text-left grid grid-cols-[auto_1fr_auto] gap-5 sm:gap-8 py-7 items-start cursor-pointer"
                  >
                    <span className="font-editorial text-[40px] leading-none text-rule dark:text-stone-700 tabular-nums">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block font-editorial text-2xl text-ink dark:text-stone-50">{r.round}</span>
                      <span className="block mt-2 text-[15px] leading-relaxed text-ink-soft dark:text-stone-400 max-w-lg">{r.problem}</span>
                      <span className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-ink dark:text-stone-200">
                        <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: accentOf(book.id) }} />
                        {book.title}
                      </span>
                    </span>
                    <ArrowUpRight className="w-5 h-5 mt-2 text-ink-soft group-hover:text-ink group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform dark:text-stone-500 dark:group-hover:text-stone-200" />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-20 grid sm:grid-cols-3 gap-8 sm:gap-10">
          {STEPS.map((s) => (
            <div key={s.n} className="border-t border-rule dark:border-stone-800 pt-5">
              <span className="font-mono text-[11px] text-clay dark:text-orange-300">{s.n}</span>
              <h3 className="mt-2 font-editorial text-xl text-ink dark:text-stone-50">{s.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-soft dark:text-stone-400">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

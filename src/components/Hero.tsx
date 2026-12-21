import React, { useEffect, useRef } from 'react';
import { ArrowDown, BookOpen } from 'lucide-react';
import { Book, BUNDLE_DEAL } from '../data/books';
import { formatPrice } from '../utils/format';
import { Book3D } from './Book3D';

interface HeroProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
  onOpenSampleReader: (book: Book) => void;
}

// How each book stands on the shelf: size and resting angle.
const SHELF_POSES = [
  { width: 170, rotateY: 24, z: 1, lift: 0 },
  { width: 200, rotateY: -18, z: 3, lift: 10 },
  { width: 170, rotateY: -34, z: 2, lift: 0 },
];

export const Hero: React.FC<HeroProps> = ({ books, onSelectBook, onOpenSampleReader }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const prices = books.map((b) => b.price);
  const noneAvailable = books.every((b) => !b.available);
  const shelfBooks = books.filter((b) => BUNDLE_DEAL.includedBookIds.includes(b.id));

  // The shelf turns a little toward the pointer. Off for people who ask for less motion.
  useEffect(() => {
    const stage = stageRef.current;
    const tilt = tiltRef.current;
    if (!stage || !tilt) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let frame = 0;
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        tilt.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 6}deg)`;
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      tilt.style.transform = 'rotateY(0deg) rotateX(0deg)';
    };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section id="top" className="relative overflow-hidden paper-grain border-b border-rule/70 dark:border-stone-800">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-14 pb-16 md:pt-20 md:pb-24 grid md:grid-cols-12 gap-4 md:gap-8 items-center">
        <div className="md:col-span-6 lg:col-span-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-clay dark:text-orange-300 mb-6">
            Placement season · PDF e-books
          </p>
          <h1 className="font-editorial text-[44px] leading-[1.02] sm:text-6xl lg:text-[68px] font-medium tracking-[-0.02em] text-ink dark:text-stone-50">
            Books for the three rounds that decide{' '}
            <em className="font-normal text-clay dark:text-orange-300">your offer.</em>
          </h1>
          <p className="mt-6 text-[17px] leading-relaxed text-ink-soft dark:text-stone-400 max-w-[34rem]">
            Solved aptitude questions, the coding patterns that keep coming back, and interview answers you can make your
            own. Plus an SQL book and {books.filter((b) => b.category === 'Career Skills').length} career skills books, {books.length} in all.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#catalog"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-ink text-paper text-[15px] font-semibold hover:bg-black dark:bg-stone-100 dark:text-night dark:hover:bg-white transition-colors"
            >
              Browse the books
              <ArrowDown className="w-4 h-4" />
            </a>
            <button
              onClick={() => onOpenSampleReader(shelfBooks[0] ?? books[0])}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-ink/25 text-ink text-[15px] font-semibold hover:border-ink hover:bg-paper-deep dark:border-stone-600 dark:text-stone-100 dark:hover:bg-night-raised transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Read a free chapter
            </button>
          </div>

          <dl className="mt-10 grid grid-cols-3 max-w-md border-t border-rule dark:border-stone-800 pt-5 text-[13px]">
            <div>
              <dt className="text-ink-soft dark:text-stone-500">Each book</dt>
              <dd className="mt-1 font-editorial text-xl text-ink dark:text-stone-100">
                {formatPrice(Math.min(...prices), 'INR')}–{formatPrice(Math.max(...prices), 'INR')}
              </dd>
            </div>
            <div>
              <dt className="text-ink-soft dark:text-stone-500">Placement bundle</dt>
              <dd className="mt-1 font-editorial text-xl text-ink dark:text-stone-100">{formatPrice(BUNDLE_DEAL.price, 'INR')}</dd>
            </div>
            <div>
              <dt className="text-ink-soft dark:text-stone-500">Books</dt>
              <dd className="mt-1 font-editorial text-xl text-ink dark:text-stone-100">{books.length} PDFs</dd>
            </div>
          </dl>

          {noneAvailable && (
            <p className="mt-5 text-[13px] text-ink-soft dark:text-stone-500">
              Sales open soon. You can read a free sample chapter of every book now.
            </p>
          )}
        </div>

        {/* The shelf */}
        <div ref={stageRef} className="md:col-span-6 relative h-[290px] sm:h-[400px] md:h-[460px] select-none">
          <div className="absolute inset-x-0 bottom-10 flex justify-center" style={{ perspective: '1600px' }}>
            <div
              ref={tiltRef}
              className="relative flex items-end justify-center"
              style={{ transformStyle: 'preserve-3d', transition: 'transform 0.6s cubic-bezier(0.2,0.7,0.2,1)' }}
            >
              {shelfBooks.map((book, i) => {
                const pose = SHELF_POSES[i];
                return (
                  <button
                    key={book.id}
                    onClick={() => onSelectBook(book)}
                    aria-label={`Open details for ${book.title}`}
                    className="book3d-hover relative cursor-pointer focus:outline-none -mx-3 sm:-mx-1 scale-[0.72] sm:scale-90 md:scale-100 origin-bottom"
                    style={{ zIndex: pose.z, marginBottom: pose.lift }}
                  >
                    <Book3D book={book} width={pose.width} rotateY={pose.rotateY} />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="shelf absolute inset-x-2 sm:inset-x-6 bottom-6" />
        </div>
      </div>
    </section>
  );
};

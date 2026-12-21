import React from 'react';
import { Bookmark, BookOpen, Check } from 'lucide-react';
import { Book, BUNDLE_DEAL } from '../data/books';
import { formatPrice } from '../utils/format';
import { Book3D, accentOf } from './Book3D';

interface CatalogProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
  onOpenSampleReader: (book: Book) => void;
  onAddToCart: (book: Book) => void;
  onAddBundleToCart: () => void;
  wishlistIds: string[];
  onToggleWishlist: (bookId: string) => void;
}

const LABELS: Record<string, string> = {
  'aptitude-pack': 'Round 1 · Online test',
  'coding-round-pack': 'Round 2 · Coding',
  'sql-dbms-pack': 'Round 2 · Technical',
  'interview-answers-pack': 'Round 3 · Interview',
};
const labelOf = (book: Book) => LABELS[book.id] ?? 'Career skills';

interface BookCardProps {
  book: Book;
  saved: boolean;
  compact?: boolean;
  onSelectBook: (book: Book) => void;
  onOpenSampleReader: (book: Book) => void;
  onAddToCart: (book: Book) => void;
  onToggleWishlist: (bookId: string) => void;
}

const BookCard: React.FC<BookCardProps> = ({
  book,
  saved,
  compact = false,
  onSelectBook,
  onOpenSampleReader,
  onAddToCart,
  onToggleWishlist,
}) => (
  <article className="group flex flex-col">
    {/* Plinth with the standing book */}
    <div
      className={`book3d-hover relative rounded-[22px] flex items-end justify-center overflow-hidden ${
        compact ? 'h-[290px] pb-8' : 'h-[340px] pb-10'
      }`}
      style={{ backgroundColor: `color-mix(in srgb, ${accentOf(book.id)} 12%, var(--color-paper-deep))` }}
    >
      <div
        className="absolute inset-x-0 bottom-0 h-16"
        style={{ background: `color-mix(in srgb, ${accentOf(book.id)} 20%, var(--color-paper-deep))` }}
        aria-hidden="true"
      />
      <button
        onClick={() => onSelectBook(book)}
        className="relative cursor-pointer focus:outline-none"
        aria-label={`Open details for ${book.title}`}
      >
        <Book3D book={book} width={compact ? 150 : 168} rotateY={-26} />
      </button>
      <button
        onClick={() => onToggleWishlist(book.id)}
        aria-label={saved ? `Remove ${book.title} from saved` : `Save ${book.title} for later`}
        className={`absolute top-4 right-4 p-2.5 rounded-full transition-colors cursor-pointer ${
          saved ? 'bg-ink text-paper' : 'bg-paper/80 text-ink hover:bg-paper'
        }`}
      >
        <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
      </button>
      {!book.available && (
        <span className="absolute top-4 left-4 font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1.5 rounded-full bg-paper/85 text-ink">
          Coming soon
        </span>
      )}
    </div>

    <div className="pt-6 flex flex-col flex-1">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft dark:text-stone-500">{labelOf(book)}</p>
      <h3
        className={`mt-2 font-editorial leading-tight font-medium text-ink dark:text-stone-50 ${compact ? 'text-[22px]' : 'text-[24px]'}`}
      >
        <button onClick={() => onSelectBook(book)} className="text-left hover:underline decoration-1 underline-offset-4 cursor-pointer">
          {book.title}
        </button>
      </h3>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-soft dark:text-stone-400">{compact ? book.subtitle : book.description}</p>

      {!compact && (
        <ul className="mt-4 space-y-1.5 text-[14px] text-ink dark:text-stone-300">
          {book.features.slice(0, 2).map((f) => (
            <li key={f} className="flex gap-2">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-clay dark:text-orange-300" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-6 flex items-center justify-between gap-3 border-t border-rule dark:border-stone-800">
        <span className="pt-4 font-editorial text-2xl text-ink dark:text-stone-50">{formatPrice(book.price, 'INR')}</span>
        <div className="pt-4 flex items-center gap-1.5">
          <button
            onClick={() => onOpenSampleReader(book)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-semibold text-ink hover:bg-paper-deep dark:text-stone-200 dark:hover:bg-night-raised transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Sample
          </button>
          <button
            onClick={() => onAddToCart(book)}
            className={`px-3.5 py-2 rounded-full text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              book.available
                ? 'bg-ink text-paper hover:bg-black dark:bg-stone-100 dark:text-night'
                : 'bg-transparent border border-rule text-ink-soft dark:border-stone-700 dark:text-stone-500'
            }`}
          >
            {book.available ? 'Add to bag' : 'Coming soon'}
          </button>
        </div>
      </div>
    </div>
  </article>
);

export const Catalog: React.FC<CatalogProps> = ({
  books,
  onSelectBook,
  onOpenSampleReader,
  onAddToCart,
  onAddBundleToCart,
  wishlistIds,
  onToggleWishlist,
}) => {
  const bundleBooks = books.filter((b) => BUNDLE_DEAL.includedBookIds.includes(b.id));
  const placementBooks = books.filter((b) => b.category !== 'Career Skills');
  const careerBooks = books.filter((b) => b.category === 'Career Skills');
  const allAvailable = bundleBooks.every((b) => b.available);
  const cardProps = { onSelectBook, onOpenSampleReader, onAddToCart, onToggleWishlist };

  return (
    <>
      <section id="catalog" className="scroll-mt-24 py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-14">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-clay dark:text-orange-300 mb-4">
                Placement books · {placementBooks.length}
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium tracking-[-0.015em] text-ink dark:text-stone-50 max-w-xl">
                Books for each round.
              </h2>
            </div>
            <p className="text-[15px] text-ink-soft dark:text-stone-400 max-w-sm">
              {books.length} books in all: {placementBooks.length} for the placement rounds here, and {careerBooks.length} career
              skills books further down. Every book has a free sample.
            </p>
          </div>

          <div className="grid gap-x-7 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
            {placementBooks.map((book) => (
              <BookCard key={book.id} book={book} saved={wishlistIds.includes(book.id)} {...cardProps} />
            ))}
          </div>
        </div>
      </section>

      {/* Bundle: the three books spine-out on a shelf */}
      <section id="bundle" className="scroll-mt-24 bg-night text-stone-200 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-20 md:py-24 grid md:grid-cols-2 gap-14 items-center">
          <div className="relative h-[300px] sm:h-[320px] order-2 md:order-1">
            <div className="absolute inset-x-0 bottom-8 flex items-end justify-center gap-0">
              {bundleBooks.map((book, i) => (
                <div
                  key={book.id}
                  className="relative"
                  style={{
                    width: 46,
                    height: 250,
                    transform: i === bundleBooks.length - 1 ? 'rotate(9deg)' : undefined,
                    transformOrigin: 'bottom right',
                    marginLeft: i === bundleBooks.length - 1 ? 18 : 2,
                  }}
                >
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
                    <Book3D book={book} width={188} depth={44} rotateY={90} rotateX={0} shadow={false} />
                  </div>
                </div>
              ))}
            </div>
            <div className="shelf absolute inset-x-10 bottom-4" />
          </div>

          <div className="order-1 md:order-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-orange-300 mb-4">The bundle</p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium tracking-[-0.015em] text-stone-50">
              All three placement books, one price.
            </h2>
            <p className="mt-5 text-[16px] leading-relaxed text-stone-400 max-w-md">
              The aptitude, coding and interview books together, as PDFs you keep. Useful if you have a drive coming up and
              don't know which round worries you most. The other books are sold on their own.
            </p>
            <div className="mt-8 flex items-baseline gap-4">
              <span className="font-editorial text-5xl text-stone-50">{formatPrice(BUNDLE_DEAL.price, 'INR')}</span>
              <span className="text-stone-500 line-through text-lg">{formatPrice(BUNDLE_DEAL.originalPrice, 'INR')}</span>
              <span className="text-orange-300 text-sm font-semibold">
                Save {formatPrice(BUNDLE_DEAL.originalPrice - BUNDLE_DEAL.price, 'INR')}
              </span>
            </div>
            <button
              onClick={onAddBundleToCart}
              className={`mt-8 px-7 py-3.5 rounded-full text-[15px] font-semibold transition-colors cursor-pointer ${
                allAvailable ? 'bg-paper text-ink hover:bg-white' : 'border border-stone-600 text-stone-300 hover:border-stone-400'
              }`}
            >
              {allAvailable ? `Get all three for ${formatPrice(BUNDLE_DEAL.price, 'INR')}` : 'Bundle opens when all three are ready'}
            </button>
          </div>
        </div>
      </section>
      {/* Career skills */}
      {careerBooks.length > 0 && (
        <section id="career" className="scroll-mt-24 py-20 md:py-28 border-b border-rule/70 dark:border-stone-800">
          <div className="max-w-6xl mx-auto px-5 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-14">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-clay dark:text-orange-300 mb-4">
                  Career skills · {careerBooks.length}
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl font-medium tracking-[-0.015em] text-ink dark:text-stone-50 max-w-xl">
                  For the job hunt and the first year at work.
                </h2>
              </div>
              <p className="text-[15px] text-ink-soft dark:text-stone-400 max-w-sm">
                Resumes, speaking up, leading a team, selling an idea and starting something of your own.
              </p>
            </div>
            <div className="grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {careerBooks.map((book) => (
                <BookCard key={book.id} book={book} saved={wishlistIds.includes(book.id)} compact {...cardProps} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

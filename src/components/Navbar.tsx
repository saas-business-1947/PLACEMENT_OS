import React from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Bookmark, Sun, Moon } from 'lucide-react';
import { formatPrice } from '../utils/format';
import { BOOKS, BUNDLE_DEAL } from '../data/books';
import { accentOf } from './Book3D';

interface NavbarProps {
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  onOpenSampleReader: () => void;
  onAddBundleToCart: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  /** Increments each time a book lands in the bag, to replay the bag animation. */
  bagPulse?: number;
}

/** Three spines standing side by side: the store's mark. */
export const SpineMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`inline-flex items-end gap-[3px] ${className}`} aria-hidden="true">
    {BOOKS.filter((b) => BUNDLE_DEAL.includedBookIds.includes(b.id)).map((book, i) => (
      <span
        key={book.id}
        className="block w-[7px] rounded-[1.5px]"
        style={{ backgroundColor: accentOf(book.id), height: [22, 26, 20][i % 3] }}
      />
    ))}
  </span>
);

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  cartTotal,
  onOpenCart,
  wishlistCount,
  onOpenWishlist,
  onOpenSampleReader,
  onAddBundleToCart,
  isDark,
  onToggleTheme,
  bagPulse = 0,
}) => {
  const link =
    'text-ink-soft hover:text-ink dark:text-stone-400 dark:hover:text-stone-100 transition-colors whitespace-nowrap cursor-pointer';

  return (
    <header className="sticky top-0 z-40 bg-paper/90 dark:bg-night/90 backdrop-blur-md border-b border-rule/70 dark:border-stone-800 transition-colors">
      <div className="bg-ink text-stone-300 text-[12px] py-2 px-4 text-center dark:bg-black">
        All {BUNDLE_DEAL.includedBookIds.length} placement e-books for{' '}
        <span className="text-white font-semibold">{formatPrice(BUNDLE_DEAL.price, 'INR')}</span>
        <span className="text-stone-500"> · PDF · pay by UPI through Razorpay · </span>
        <button onClick={onAddBundleToCart} className="underline underline-offset-4 decoration-clay hover:text-white cursor-pointer">
          See the bundle
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-6">
        <a href="#top" className="flex items-end gap-2.5 shrink-0 text-ink dark:text-stone-100">
          <SpineMark />
          <span className="font-editorial text-[22px] leading-none font-semibold tracking-tight">PlacementOS</span>
        </a>

        <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium">
          <a href="#catalog" className={link}>The books</a>
          <a href="#bundle" className={link}>Bundle</a>
          <a href="#career" className={link}>Career skills</a>
          <button onClick={onOpenSampleReader} className={link}>Free chapter</button>
          <a href="#faq" className={link}>Questions</a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-full text-ink-soft hover:text-ink hover:bg-paper-deep dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-night-raised transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {wishlistCount > 0 && (
            <button
              onClick={onOpenWishlist}
              aria-label={`Saved books: ${wishlistCount}`}
              className="relative p-2 rounded-full text-ink hover:bg-paper-deep dark:text-stone-200 dark:hover:bg-night-raised transition-colors cursor-pointer"
            >
              <Bookmark className="w-4 h-4 fill-current" />
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-clay text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            </button>
          )}

          <button
            onClick={onOpenCart}
            className="flex items-center gap-2 pl-3.5 pr-3 py-2 rounded-full text-[13px] font-semibold text-paper bg-ink hover:bg-black dark:bg-stone-100 dark:text-night dark:hover:bg-white transition-colors cursor-pointer"
          >
            <motion.span
              key={bagPulse}
              id="bag-icon-target"
              className="relative inline-flex"
              initial={false}
              animate={bagPulse > 0 ? { scale: [1, 1.4, 0.88, 1.08, 1], rotate: [0, -10, 7, -3, 0] } : { scale: 1 }}
              transition={{ duration: 0.55, ease: 'easeInOut' }}
            >
              <ShoppingBag className="w-4 h-4" />
            </motion.span>
            <span>Bag</span>
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-paper/15 dark:bg-night/10 text-[11px] flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
            {cartTotal > 0 && <span className="hidden sm:inline tabular-nums">{formatPrice(cartTotal, 'INR')}</span>}
          </button>
        </div>
      </div>
    </header>
  );
};

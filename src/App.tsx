/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BOOKS, Book, BUNDLE_DEAL } from './data/books';
import { CartItem, OrderConfirmation } from './types';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Catalog } from './components/Catalog';
import { BookDetailModal } from './components/BookDetailModal';
import { ReaderModal } from './components/ReaderModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { StudentGuidanceSection } from './components/StudentGuidanceSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { FlyToBag, FlyingBook } from './components/FlyToBag';
import { quote } from './data/catalog';
import { Check } from 'lucide-react';

export default function App() {
  // Cart and wishlist live only in this browser (localStorage). They used to be
  // written to shared Supabase tables with no user id, so every visitor saw
  // and overwrote the same cart.
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('placement_cart') || '[]') as CartItem[];
      // Keep only books that still exist, with fresh catalog data and quantity 1.
      return saved
        .map((item) => BOOKS.find((b) => b.id === item.book?.id))
        .filter((b): b is Book => Boolean(b))
        .map((book) => ({ book, quantity: 1, format: 'PDF' }));
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('placement_wishlist') || '[]') as string[];
      return saved.filter((id) => BOOKS.some((b) => b.id === id));
    } catch {
      return [];
    }
  });

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [readerBook, setReaderBook] = useState<Book | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutDiscount, setCheckoutDiscount] = useState(0);
  const [checkoutPromoCode, setCheckoutPromoCode] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  // "Fly to bag" animation state: last pointer position + books in flight
  const pointerRef = useRef({
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  });
  const flyIdRef = useRef(0);
  const [flyingBooks, setFlyingBooks] = useState<FlyingBook[]>([]);
  const [bagPulse, setBagPulse] = useState(0);

  useEffect(() => {
    const trackPointer = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointerdown', trackPointer, { passive: true });
    return () => window.removeEventListener('pointerdown', trackPointer);
  }, []);

  // Theme toggle state with persistence
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('placement_theme');
      if (saved !== null) {
        return saved === 'dark';
      }
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('placement_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem('placement_cart', JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('placement_wishlist', JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleAddToCart = (book: Book, format: string = 'PDF') => {
    if (!book.available) {
      showNotification(`"${book.title}" is coming soon.`);
      return;
    }
    if (cartItems.some((item) => item.book.id === book.id)) {
      setIsCartOpen(true);
      return;
    }
    setCartItems((prev) =>
      prev.some((item) => item.book.id === book.id) ? prev : [...prev, { book, quantity: 1, format }]
    );

    // Send the cover flying into the navbar bag icon.
    flyIdRef.current += 1;
    const flyId = flyIdRef.current;
    setFlyingBooks((prev) => [
      { id: flyId, from: pointerRef.current, image: book.coverImage },
      ...prev,
    ]);

    showNotification(`"${book.title}" added to your bag.`);
  };

  const handleAddBundleToCart = () => {
    const bundleBooks = BOOKS.filter((book) => BUNDLE_DEAL.includedBookIds.includes(book.id));
    const availableBooks = bundleBooks.filter((book) => book.available);
    if (availableBooks.length < bundleBooks.length) {
      showNotification('The bundle opens once all the books are ready.');
      return;
    }
    // All books go in at their normal price; the bundle price is applied in the bag.
    setCartItems((prev) => [
      ...prev.filter((item) => !BUNDLE_DEAL.includedBookIds.includes(item.book.id)),
      ...availableBooks.map((book) => ({ book, quantity: 1, format: 'PDF' })),
    ]);
    setIsCartOpen(true);
    showNotification(`All ${bundleBooks.length} placement e-books added. The bundle price of ₹${BUNDLE_DEAL.price} is applied in the bag.`);
  };

  // Each e-book is bought once, so quantity can only go down to zero (removal).
  const handleUpdateQuantity = (bookId: string, delta: number) => {
    if (delta < 0) {
      setCartItems((prev) => prev.filter((item) => item.book.id !== bookId));
    }
  };

  const handleRemoveFromCart = (bookId: string) => {
    setCartItems((prev) => prev.filter((item) => item.book.id !== bookId));
  };

  const handleToggleWishlist = (bookId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(bookId);
      if (exists) {
        return prev.filter((id) => id !== bookId);
      } else {
        const book = BOOKS.find((b) => b.id === bookId);
        if (book) showNotification(`Saved "${book.title}" for later.`);
        return [...prev, bookId];
      }
    });
  };

  const handleCheckout = (discountAmount: number, promoCode: string) => {
    setCheckoutDiscount(discountAmount);
    setCheckoutPromoCode(promoCode);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderComplete = (_order: OrderConfirmation) => {
    setCartItems([]);
  };

  const cartCount = cartItems.length;
  const cartTotal = quote(cartItems.map((item) => item.book.id)).total;
  const wishlistBooks = BOOKS.filter((b) => wishlistIds.includes(b.id));
  const featuredBook = BOOKS[0];

  return (
    <div className="min-h-screen bg-paper dark:bg-night text-ink dark:text-stone-100 selection:bg-clay selection:text-white transition-colors duration-300">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 24, stiffness: 320 }}
            className="fixed bottom-6 right-6 left-6 sm:left-auto z-50 bg-ink dark:bg-night-raised text-stone-100 text-[13px] px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 max-w-md"
          >
            <Check className="w-4 h-4 text-orange-300 shrink-0" />
            <span>{notification}</span>
            <button
              onClick={() => setIsCartOpen(true)}
              className="ml-auto pl-2 underline underline-offset-4 text-stone-300 hover:text-white cursor-pointer font-semibold whitespace-nowrap"
            >
              View bag
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar Navigation */}
      <Navbar
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        wishlistCount={wishlistIds.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenSampleReader={() => setReaderBook(featuredBook)}
        onAddBundleToCart={handleAddBundleToCart}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        bagPulse={bagPulse}
      />

      {/* Book flying into the bag icon */}
      {flyingBooks.map((fb) => (
        <FlyToBag
          key={fb.id}
          book={fb}
          onLanded={() => setBagPulse((p) => p + 1)}
          onDone={(id) => setFlyingBooks((prev) => prev.filter((b) => b.id !== id))}
        />
      ))}

      {/* Main Content */}
      <main>
        {/* Hero Section */}
        <Hero books={BOOKS} onSelectBook={setSelectedBook} onOpenSampleReader={setReaderBook} />

        {/* Catalog Section */}
        <Catalog
          books={BOOKS}
          onSelectBook={setSelectedBook}
          onOpenSampleReader={setReaderBook}
          onAddToCart={handleAddToCart}
          onAddBundleToCart={handleAddBundleToCart}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
        />

        {/* Student Problems & Solutions Guidance */}
        <StudentGuidanceSection books={BOOKS} onSelectBook={setSelectedBook} />

        {/* Student FAQ & Compatibility */}
        <FaqSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals & Drawers */}
      <BookDetailModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onAddToCart={(book, format) => {
          handleAddToCart(book, format);
          setSelectedBook(null);
        }}
        onOpenSampleReader={setReaderBook}
        isWishlisted={selectedBook ? wishlistIds.includes(selectedBook.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      {readerBook && (
        <ReaderModal
          book={readerBook}
          onClose={() => setReaderBook(null)}
          onAddToCart={handleAddToCart}
          allBooks={BOOKS}
          onSwitchBook={setReaderBook}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleCheckout}
        onUpgradeToBundle={handleAddBundleToCart}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistBooks={wishlistBooks}
        onRemoveWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenSampleReader={(book) => {
          setReaderBook(book);
          setIsWishlistOpen(false);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        discountAmount={checkoutDiscount}
        promoCode={checkoutPromoCode}
        onOrderComplete={handleOrderComplete}
      />
    </div>
  );
}

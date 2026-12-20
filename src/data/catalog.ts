/**
 * Single source of truth for what can be bought and what it costs.
 * Imported by the website AND by the server functions in /functions,
 * so the price a student sees is the price the server charges.
 *
 * Set `available: true` only after the finished PDF is uploaded to the
 * private "books" bucket in Supabase Storage at `pdfPath`.
 */
export interface CatalogItem {
  id: string;
  title: string;
  /** Price in whole rupees. */
  price: number;
  /** Path of the PDF inside the private Supabase Storage bucket "books". */
  pdfPath: string;
  available: boolean;
}

export const CATALOG: CatalogItem[] = [
  {
    id: 'aptitude-pack',
    title: 'Mass-Recruiter Aptitude Pack',
    price: 149,
    pdfPath: 'aptitude-pack.pdf',
    available: false,
  },
  {
    id: 'coding-round-pack',
    title: 'Coding Round Pack',
    price: 149,
    pdfPath: 'coding-round-pack.pdf',
    available: false,
  },
  {
    id: 'interview-answers-pack',
    title: 'Interview Answers Pack',
    price: 99,
    pdfPath: 'interview-answers-pack.pdf',
    available: false,
  },
];

/** Flat price when all three books are bought together. */
export const BUNDLE_PRICE = 299;

export interface PriceQuote {
  items: CatalogItem[];
  subtotal: number;
  discount: number;
  total: number;
  isBundle: boolean;
}

/**
 * Works out the price for a list of book ids. Unknown and duplicate ids are
 * ignored, because each e-book is bought once.
 */
export function quote(bookIds: string[]): PriceQuote {
  const unique = Array.from(new Set(bookIds));
  const items = CATALOG.filter((b) => unique.includes(b.id));
  const subtotal = items.reduce((sum, b) => sum + b.price, 0);
  const isBundle = items.length === CATALOG.length && CATALOG.length > 1;
  const total = isBundle ? Math.min(subtotal, BUNDLE_PRICE) : subtotal;
  return { items, subtotal, discount: subtotal - total, total, isBundle };
}

export const getCatalogItem = (id: string) => CATALOG.find((b) => b.id === id);

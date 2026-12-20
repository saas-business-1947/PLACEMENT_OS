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
  {
    id: 'sql-dbms-pack',
    title: 'SQL and DBMS Interview Pack',
    price: 149, // suggested price, not final
    pdfPath: 'sql-dbms-pack.pdf',
    available: false,
  },
  {
    id: 'resume-job-hunt',
    title: 'Resume, LinkedIn and Job Hunt',
    price: 99, // suggested price, not final
    pdfPath: 'resume-job-hunt.pdf',
    available: false,
  },
  {
    id: 'first-job-guide',
    title: 'First Job Survival Guide',
    price: 99, // suggested price, not final
    pdfPath: 'first-job-guide.pdf',
    available: false,
  },
  {
    id: 'communication-skills',
    title: 'Communication and Soft Skills',
    price: 99, // suggested price, not final
    pdfPath: 'communication-skills.pdf',
    available: false,
  },
  {
    id: 'leadership-mentorship',
    title: 'Leadership, Teamwork and Mentorship',
    price: 99, // suggested price, not final
    pdfPath: 'leadership-mentorship.pdf',
    available: false,
  },
  {
    id: 'sales-persuasion',
    title: 'Sales and Persuasion',
    price: 99, // suggested price, not final
    pdfPath: 'sales-persuasion.pdf',
    available: false,
  },
  {
    id: 'entrepreneurship',
    title: 'Starting Up in College',
    price: 99, // suggested price, not final
    pdfPath: 'entrepreneurship.pdf',
    available: false,
  },
];

/** The three placement books sold together as the Placement Season Bundle. */
export const BUNDLE_BOOK_IDS = ['aptitude-pack', 'coding-round-pack', 'interview-answers-pack'];

/** Flat price for the three bundle books bought together. Other books keep their own price. */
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
  const bundleItems = items.filter((b) => BUNDLE_BOOK_IDS.includes(b.id));
  const isBundle = bundleItems.length === BUNDLE_BOOK_IDS.length;
  const bundleSubtotal = bundleItems.reduce((sum, b) => sum + b.price, 0);
  const total = isBundle
    ? subtotal - bundleSubtotal + Math.min(bundleSubtotal, BUNDLE_PRICE)
    : subtotal;
  return { items, subtotal, discount: subtotal - total, total, isBundle };
}

export const getCatalogItem = (id: string) => CATALOG.find((b) => b.id === id);

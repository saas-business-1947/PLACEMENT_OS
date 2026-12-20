import { BUNDLE_PRICE, CATALOG, getCatalogItem } from './catalog';

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  authorBio: string;
  category: 'Aptitude & Rounds' | 'Coding Round' | 'Interviews';
  problemSolved: string;
  price: number; // in INR, always taken from catalog.ts
  originalPrice: number;
  coverImage: string;
  publicationYear: number;
  /** Real page count of the finished PDF. Leave undefined until the PDF exists. */
  pages?: number;
  readTime?: string;
  formats: string[];
  /** False until the finished PDF is uploaded and can be delivered. */
  available: boolean;
  description: string;
  synopsis: string;
  /** Planned chapters. Add page numbers only once the PDF is final. */
  toc: { chapter: string; title: string; page?: number }[];
  excerpt: {
    title: string;
    subtitle: string;
    content: string[];
  };
  features: string[];
  /** Only reviews from real buyers, added with their permission. */
  reviews: { quote: string; reviewer: string; role: string; publication: string }[];
  featured?: boolean;
}

const AUTHOR = 'PlacementOS';
const AUTHOR_BIO =
  'Written and checked by the PlacementOS team for students preparing for campus and off-campus fresher hiring.';

const priceOf = (id: string) => getCatalogItem(id)?.price ?? 0;
const availableOf = (id: string) => getCatalogItem(id)?.available ?? false;

export const BOOKS: Book[] = [
  {
    id: 'aptitude-pack',
    title: 'Mass-Recruiter Aptitude Pack',
    subtitle: 'Solved quant, reasoning and verbal questions in the pattern of fresher hiring tests',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Aptitude & Rounds',
    problemSolved: 'Getting cut in the first online aptitude round before anyone reads your resume.',
    price: priceOf('aptitude-pack'),
    originalPrice: priceOf('aptitude-pack'),
    coverImage: '/assets/covers/aptitude-pack.svg',
    publicationYear: 2026,
    formats: ['PDF'],
    available: availableOf('aptitude-pack'),
    description:
      'About 300 solved questions written in the style of the online tests used by large IT recruiters, with a short method and a timing tip for each topic.',
    synopsis:
      'Each chapter covers one topic, starts with the method in plain words, then gives solved questions from easy to test level. Questions are written by us in the style of common fresher tests; they are not copied from any real exam paper.',
    toc: [
      { chapter: 'Part 1', title: 'Quantitative aptitude: percentages, profit and loss, ratios, time and work, speed and distance' },
      { chapter: 'Part 2', title: 'Logical reasoning: series, coding-decoding, blood relations, seating arrangements, syllogisms' },
      { chapter: 'Part 3', title: 'Verbal ability: reading comprehension, sentence correction, para jumbles' },
      { chapter: 'Part 4', title: 'Timing plan for a full test and a one-page formula sheet' },
    ],
    excerpt: {
      title: 'Sample: Percentages',
      subtitle: 'Free sample chapter',
      content: [
        'Percentages sit underneath profit and loss, discounts, interest and data interpretation, so they are the best first topic.',
        'The one idea to remember: a percentage change is always measured against the starting value.',
      ],
    },
    features: [
      'About 300 solved questions with step-by-step answers',
      'A short method and timing tip for every topic',
      'One-page formula sheet for revision',
    ],
    reviews: [],
    featured: true,
  },
  {
    id: 'coding-round-pack',
    title: 'Coding Round Pack',
    subtitle: 'The most common coding patterns in fresher tests, solved in C, Java and Python',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Coding Round',
    problemSolved: 'Freezing in the coding round because you have not seen the pattern behind the question.',
    price: priceOf('coding-round-pack'),
    originalPrice: priceOf('coding-round-pack'),
    coverImage: '/assets/covers/coding-round-pack.svg',
    publicationYear: 2026,
    formats: ['PDF'],
    available: availableOf('coding-round-pack'),
    description:
      'About 50 to 60 problems grouped by pattern, each with the idea in plain words, a solution in C, Java and Python, and the mistakes that fail hidden test cases.',
    synopsis:
      'Fresher coding rounds reuse a small set of patterns: arrays and strings, two pointers, hashing, sorting, recursion and simple dynamic programming. Learn the pattern once and the questions start to look familiar.',
    toc: [
      { chapter: 'Part 1', title: 'Arrays and strings' },
      { chapter: 'Part 2', title: 'Two pointers and sliding window' },
      { chapter: 'Part 3', title: 'Hashing, sorting and searching' },
      { chapter: 'Part 4', title: 'Recursion and simple dynamic programming' },
      { chapter: 'Part 5', title: 'Input and output tricks for online judges' },
    ],
    excerpt: {
      title: 'Sample: Two pointers',
      subtitle: 'Free sample chapter',
      content: [
        'Two pointers is the pattern behind many "find a pair" and "reverse in place" questions.',
        'Put one index at each end of a sorted array and move the one that brings you closer to the answer.',
      ],
    },
    features: [
      'Problems grouped by pattern, not at random',
      'Solutions in C, Java and Python',
      'Common mistakes that fail hidden test cases',
    ],
    reviews: [],
  },
  {
    id: 'interview-answers-pack',
    title: 'Interview Answers Pack',
    subtitle: 'HR and basic technical questions with answer templates you can make your own',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Interviews',
    problemSolved: 'Giving vague, memorised answers in HR and technical interviews.',
    price: priceOf('interview-answers-pack'),
    originalPrice: priceOf('interview-answers-pack'),
    coverImage: '/assets/covers/interview-answers-pack.svg',
    publicationYear: 2026,
    formats: ['PDF'],
    available: availableOf('interview-answers-pack'),
    description:
      'The questions freshers are asked most often, with a structure for each answer and a worked example you can adapt to your own projects and background.',
    synopsis:
      'Interviewers are not looking for perfect English. They want clear, specific answers. Each question comes with what the interviewer is checking, a simple structure and an example.',
    toc: [
      { chapter: 'Part 1', title: 'HR questions: introduce yourself, strengths, weaknesses, why this company' },
      { chapter: 'Part 2', title: 'Talking about your projects and internship' },
      { chapter: 'Part 3', title: 'Basic technical questions: OOP, DBMS, operating systems, networks' },
      { chapter: 'Part 4', title: 'Questions to ask the interviewer' },
    ],
    excerpt: {
      title: 'Sample: Tell me about yourself',
      subtitle: 'Free sample chapter',
      content: [
        'This is usually the first question, and it sets the tone for the rest of the interview.',
        'Use present, past, future: who you are now, what you have done, and why this role is your next step.',
      ],
    },
    features: [
      'Answer structures, not scripts to memorise',
      'Worked examples for freshers from any branch',
      'Basic technical questions with short, correct answers',
    ],
    reviews: [],
  },
];

const FULL_PRICE = CATALOG.reduce((sum, b) => sum + b.price, 0);

export const BUNDLE_DEAL = {
  id: 'placement-season-bundle',
  title: 'Placement Season Bundle',
  subtitle: `All ${CATALOG.length} e-books together`,
  price: BUNDLE_PRICE,
  originalPrice: FULL_PRICE,
  savingsPercent: Math.round((1 - BUNDLE_PRICE / FULL_PRICE) * 100),
  description: 'The aptitude, coding and interview packs together at one price.',
  includedBookIds: BOOKS.map((b) => b.id),
};

export const MULTI_BOOK_TIERS = [
  { count: CATALOG.length, price: BUNDLE_PRICE, label: `All ${CATALOG.length}` },
];

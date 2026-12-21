import { BUNDLE_BOOK_IDS, BUNDLE_PRICE, CATALOG, getCatalogItem } from './catalog';

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  authorBio: string;
  category: 'Aptitude & Rounds' | 'Coding Round' | 'Interviews' | 'Career Skills';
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
    pages: 191,
    formats: ['PDF'],
    available: availableOf('aptitude-pack'),
    description:
      'About 680 solved questions written in the style of the online tests used by large IT recruiters: worked examples, practice sets with full solutions, two full mock tests, a test-day plan and a formula sheet.',
    synopsis:
      'Each chapter covers one topic, starts with the method in plain words, then gives solved questions from easy to test level. Questions are written by us in the style of common fresher tests; they are not copied from any real exam paper.',
    toc: [
      { chapter: 'Part 1', title: 'Quantitative aptitude: percentages, profit and loss, ratios, time and work, speed and distance' },
      { chapter: 'Part 2', title: 'Logical reasoning: series, coding-decoding, blood relations, seating arrangements, syllogisms' },
      { chapter: 'Part 3', title: 'Verbal ability: reading comprehension, sentence correction, para jumbles' },
      { chapter: 'Part 4', title: 'Test-day plan, two full 45-question mock tests and a formula sheet' },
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
      'About 680 solved questions with step-by-step answers',
      'Two full mock tests with answer keys',
      'A short method and timing tip for every topic',
      'One-page formula sheet for revision',
    ],
    reviews: [],
    featured: true,
  },
  {
    id: 'coding-round-pack',
    title: 'Coding Round Pack',
    subtitle: 'The most common coding patterns in fresher tests, solved in C++, Java and Python',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Coding Round',
    problemSolved: 'Freezing in the coding round because you have not seen the pattern behind the question.',
    price: priceOf('coding-round-pack'),
    originalPrice: priceOf('coding-round-pack'),
    coverImage: '/assets/covers/coding-round-pack.svg',
    publicationYear: 2026,
    pages: 210,
    formats: ['PDF'],
    available: availableOf('coding-round-pack'),
    description:
      '62 problems grouped by pattern, each with the idea in plain words, a tested solution in C++, Java and Python, edge cases, and the mistakes that fail hidden test cases.',
    synopsis:
      'Fresher coding rounds reuse a small set of patterns: arrays and strings, two pointers, hashing, sorting, recursion and simple dynamic programming. Learn the pattern once and the questions start to look familiar.',
    toc: [
      { chapter: 'Part 1', title: 'Arrays and strings' },
      { chapter: 'Part 2', title: 'Two pointers and sliding window' },
      { chapter: 'Part 3', title: 'Hashing, sorting and searching' },
      { chapter: 'Part 4', title: 'Stacks, matrices and recursion' },
      { chapter: 'Part 5', title: 'Dynamic programming, greedy and grid search' },
      { chapter: 'Part 6', title: 'Input and output templates for online judges and a 30-day plan' },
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
      'Every solution run against test cases in C++, Java and Python',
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
    pages: 152,
    formats: ['PDF'],
    available: availableOf('interview-answers-pack'),
    description:
      'The HR, project, behavioural and technical questions freshers are asked most often, with what the interviewer is checking, a structure and a worked example for each, plus two full mock interviews and worksheets.',
    synopsis:
      'Interviewers are not looking for perfect English. They want clear, specific answers. Each question comes with what the interviewer is checking, a simple structure and an example.',
    toc: [
      { chapter: 'Part 1', title: 'HR questions: introduce yourself, strengths, weaknesses, why this company' },
      { chapter: 'Part 2', title: 'Talking about your projects and internship' },
      { chapter: 'Part 3', title: 'Basic technical questions: OOP, DBMS, operating systems, networks' },
      { chapter: 'Part 4', title: 'DSA, web, puzzles and questions for non-CS branches' },
      { chapter: 'Part 5', title: 'Interview day, group discussions, questions to ask, and two mock interviews' },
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
  {
    id: 'sql-dbms-pack',
    title: 'SQL and DBMS Interview Pack',
    subtitle: 'Queries you will be asked in tests and interviews, with real outputs, plus the DBMS theory behind them',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Coding Round',
    problemSolved: 'Getting stuck on "write a query" and DBMS theory questions in technical rounds.',
    price: priceOf('sql-dbms-pack'),
    originalPrice: priceOf('sql-dbms-pack'),
    coverImage: '/assets/covers/sql-dbms-pack.svg',
    publicationYear: 2026,
    pages: 113,
    formats: ['PDF'],
    available: availableOf('sql-dbms-pack'),
    description:
      'One practice database used throughout the book. Every query was run on it and the real output is printed, from SELECT basics to joins, subqueries and window functions, plus 40 classic interview queries and DBMS theory.',
    synopsis:
      'Learn SQL the way interviews test it: by writing queries against data and checking the output. Each chapter builds on the same small company database, so you can try every query yourself.',
    toc: [
      { chapter: 'Part 1', title: 'Basics, filtering, sorting and aggregates' },
      { chapter: 'Part 2', title: 'Joins and subqueries' },
      { chapter: 'Part 3', title: 'Window functions and changing data' },
      { chapter: 'Part 4', title: '40 classic interview queries (second highest salary, duplicates, running totals)' },
      { chapter: 'Part 5', title: 'DBMS theory: keys, normalisation, transactions, indexes, and practice sets' },
    ],
    excerpt: {
      title: 'Sample: The second highest salary',
      subtitle: 'Free sample',
      content: [
        'The most asked SQL interview question has more than one correct answer.',
        'Learn the subquery version and the window function version, and know what each does with ties.',
      ],
    },
    features: [
      'Every query run on a real database with its output shown',
      '40 classic interview queries',
      'DBMS theory in short, correct answers',
    ],
    reviews: [],
  },
  {
    id: 'resume-job-hunt',
    title: 'Resume, LinkedIn and Job Hunt',
    subtitle: 'Get shortlisted on campus and off campus, and stay safe from fake offers',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Career Skills',
    problemSolved: 'Applying everywhere and hearing nothing back.',
    price: priceOf('resume-job-hunt'),
    originalPrice: priceOf('resume-job-hunt'),
    coverImage: '/assets/covers/resume-job-hunt.svg',
    publicationYear: 2026,
    pages: 70,
    formats: ['PDF'],
    available: availableOf('resume-job-hunt'),
    description:
      'How to write a one-page fresher resume that passes the first screen, build a LinkedIn profile recruiters trust, find off-campus openings, ask for referrals, write cold emails, and spot fake job offers.',
    synopsis:
      'Most fresher resumes fail in the first few seconds of a screen. This book shows what recruiters look for, with before-and-after examples, and a weekly job-hunt routine.',
    toc: [
      { chapter: 'Part 1', title: 'The one-page fresher resume, line by line' },
      { chapter: 'Part 2', title: 'LinkedIn profile and posting' },
      { chapter: 'Part 3', title: 'Off-campus job hunt, referrals and cold emails' },
      { chapter: 'Part 4', title: 'Staying safe from job scams' },
      { chapter: 'Part 5', title: 'Role-specific resume tips and templates' },
    ],
    excerpt: {
      title: 'Sample: Project lines that get noticed',
      subtitle: 'Free sample',
      content: [
        'A project line should say what you built, how, and what happened.',
        '"Built a hostel complaint app in Spring Boot used by 300 students" beats "Worked on a web project".',
      ],
    },
    features: [
      'Before-and-after resume examples',
      'Referral and cold email templates',
      'A checklist for spotting fake offers',
    ],
    reviews: [],
  },
  {
    id: 'first-job-guide',
    title: 'First Job Survival Guide',
    subtitle: 'From offer letter to first appraisal: salary, PF, tax and your first 90 days',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Career Skills',
    problemSolved: 'Not understanding your offer letter, payslip or tax, and feeling lost in the first months at work.',
    price: priceOf('first-job-guide'),
    originalPrice: priceOf('first-job-guide'),
    coverImage: '/assets/covers/first-job-guide.svg',
    publicationYear: 2026,
    pages: 50,
    formats: ['PDF'],
    available: availableOf('first-job-guide'),
    description:
      'CTC versus in-hand salary with worked examples, PF and gratuity, income tax under the new regime for 2026-27, bonds and fake offers, the first 90 days, appraisals, switching jobs, and money habits for your first salary.',
    synopsis:
      'Nobody teaches what happens after the offer. This guide explains it in plain words for Indian freshers, with checklists for before joining, the first month, every year and leaving a job.',
    toc: [
      { chapter: 'Part 1', title: 'Before you join: offer letters, bonds, documents, relocation' },
      { chapter: 'Part 2', title: 'Understanding your salary: CTC, payslip, PF, gratuity, income tax' },
      { chapter: 'Part 3', title: 'Your first 90 days' },
      { chapter: 'Part 4', title: 'Appraisals, learning and switching jobs' },
      { chapter: 'Part 5', title: 'Money habits, insurance and checklists' },
    ],
    excerpt: {
      title: 'Sample: Why a 6 lakh package is not 50,000 a month',
      subtitle: 'Free sample',
      content: [
        'CTC includes things you never receive as monthly cash, like the employer PF contribution and gratuity.',
        'In our worked example, a 6 lakh CTC gives about 42,000 a month in hand.',
      ],
    },
    features: [
      'Worked salary and tax examples for 2026-27',
      'PF, gratuity and labour code changes explained',
      'Checklists for every stage',
    ],
    reviews: [],
  },
  {
    id: 'communication-skills',
    title: 'Communication and Soft Skills',
    subtitle: 'Speak, write and present with confidence at college and work',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Career Skills',
    problemSolved: 'Knowing the work but struggling to explain it in meetings, emails and presentations.',
    price: priceOf('communication-skills'),
    originalPrice: priceOf('communication-skills'),
    coverImage: '/assets/covers/communication-skills.svg',
    publicationYear: 2026,
    pages: 68,
    formats: ['PDF'],
    available: availableOf('communication-skills'),
    description:
      'Clear speaking, meetings, emails and chat, documents and bug reports, presentations, listening, feedback, difficult conversations, working with clients, time management and other soft skills, with a 30-day practice plan and a workbook with model answers.',
    synopsis:
      'Good communication is a set of habits you can learn: put the point first, be specific, and make the next step clear. Each chapter gives templates and examples from college and work.',
    toc: [
      { chapter: 'Part 1', title: 'Foundations: clarity and confidence' },
      { chapter: 'Part 2', title: 'Speaking at work: meetings, calls, small talk' },
      { chapter: 'Part 3', title: 'Writing at work: emails, chat, documents' },
      { chapter: 'Part 4', title: 'Presenting and handling questions' },
      { chapter: 'Part 5', title: 'Feedback, conflict, clients, soft skills, and a workbook with model answers' },
    ],
    excerpt: {
      title: 'Sample: Lead with the point',
      subtitle: 'Free sample',
      content: [
        'Busy people read the first line and decide whether to read the rest.',
        '"The demo moves to Tuesday" should come before the reasons, not after them.',
      ],
    },
    features: [
      'Email and message templates for real situations',
      'A 30-day practice plan',
      '40 exercises with model answers',
    ],
    reviews: [],
  },
  {
    id: 'leadership-mentorship',
    title: 'Leadership, Teamwork and Mentorship',
    subtitle: 'Lead projects and teams without a title, and find mentors or become one',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Career Skills',
    problemSolved: 'Not knowing how to lead a project group, handle conflict, or answer leadership questions in interviews.',
    price: priceOf('leadership-mentorship'),
    originalPrice: priceOf('leadership-mentorship'),
    coverImage: '/assets/covers/leadership-mentorship.svg',
    publicationYear: 2026,
    pages: 54,
    formats: ['PDF'],
    available: availableOf('leadership-mentorship'),
    description:
      'Ownership and decisions, being a great team member, leading college projects, clubs and fests, influencing without authority, delegation, mentorship (finding mentors, being a good mentee, mentoring others), first steps as a team lead, and case studies.',
    synopsis:
      'Leadership starts long before a title. This book shows how to lead in situations students and freshers actually face, and how to turn them into strong interview stories.',
    toc: [
      { chapter: 'Part 1', title: 'Leading yourself: ownership, reliability, decisions' },
      { chapter: 'Part 2', title: 'Teamwork and psychological safety' },
      { chapter: 'Part 3', title: 'Leading without authority: projects, clubs, fests' },
      { chapter: 'Part 4', title: 'Mentorship: finding mentors and mentoring others' },
      { chapter: 'Part 5', title: 'First steps as a team lead, case studies and workbook' },
    ],
    excerpt: {
      title: 'Sample: Ownership',
      subtitle: 'Free sample',
      content: [
        'A task-taker says the API is done. An owner checks that it is actually being used.',
        'Ownership means treating the result as yours to make happen, not only your task list.',
      ],
    },
    features: [
      'Eight case studies with discussion',
      'Model answers to leadership interview questions',
      'The GROW model for mentoring conversations',
    ],
    reviews: [],
  },
  {
    id: 'sales-persuasion',
    title: 'Sales and Persuasion',
    subtitle: 'Ethical selling, negotiation and pitching for students and freshers',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Career Skills',
    problemSolved: 'Struggling to persuade people, pitch ideas, or crack sales and business development roles.',
    price: priceOf('sales-persuasion'),
    originalPrice: priceOf('sales-persuasion'),
    coverImage: '/assets/covers/sales-persuasion.svg',
    publicationYear: 2026,
    pages: 42,
    formats: ['PDF'],
    available: availableOf('sales-persuasion'),
    description:
      'The full sales process from prospecting to closing, discovery questions, handling objections honestly, negotiation, selling yourself in interviews, pitching ideas, and sales careers for freshers in India, with scripts and role-plays.',
    synopsis:
      'Everyone sells: in interviews, at work and in business. This book teaches honest, practical selling that builds trust, and how to tell persuasion from manipulation.',
    toc: [
      { chapter: 'Part 1', title: 'Mindset and ethics of selling' },
      { chapter: 'Part 2', title: 'The sales process step by step' },
      { chapter: 'Part 3', title: 'Persuasion in interviews, at work and in negotiation' },
      { chapter: 'Part 4', title: 'Sales careers for freshers in India' },
      { chapter: 'Part 5', title: 'Scripts, role-plays and workbook' },
    ],
    excerpt: {
      title: 'Sample: Sell me this pen',
      subtitle: 'Free sample',
      content: [
        'Do not start by describing the pen.',
        'Start by asking how the interviewer writes and what bothers them about their pen, then connect the benefits to their answers.',
      ],
    },
    features: [
      'Scripts for calls, emails and follow-ups',
      'Honest answers to common objections',
      'Model answers for sales interviews',
    ],
    reviews: [],
  },
  {
    id: 'entrepreneurship',
    title: 'Starting Up in College',
    subtitle: 'Entrepreneurship for students and graduates in India',
    author: AUTHOR,
    authorBio: AUTHOR_BIO,
    category: 'Career Skills',
    problemSolved: 'Having an idea but not knowing how to test it, price it, or handle the business basics.',
    price: priceOf('entrepreneurship'),
    originalPrice: priceOf('entrepreneurship'),
    coverImage: '/assets/covers/entrepreneurship.svg',
    publicationYear: 2026,
    pages: 44,
    formats: ['PDF'],
    available: availableOf('entrepreneurship'),
    description:
      'Finding problems worth solving, talking to customers, validating before building, MVPs, pricing and unit economics, money basics, legal structures and registrations in India, DPIIT recognition, funding options, and side hustles and freelancing for students.',
    synopsis:
      'You do not need to drop out or raise crores to start. This book shows how to test an idea cheaply, understand the numbers, and handle the business basics, with worked examples and case studies.',
    toc: [
      { chapter: 'Part 1', title: 'Mindset: should you start now?' },
      { chapter: 'Part 2', title: 'From idea to first customers: validation, MVP, pricing' },
      { chapter: 'Part 3', title: 'The business side: money, structures, registrations, DPIIT' },
      { chapter: 'Part 4', title: 'Growth: marketing, team, funding' },
      { chapter: 'Part 5', title: 'Side hustles, case studies and workbook' },
    ],
    excerpt: {
      title: 'Sample: Validate before you build',
      subtitle: 'Free sample',
      content: [
        'Compliments are not evidence. Payments are.',
        'Before building an app, take orders on WhatsApp for two weeks and see whether people pay.',
      ],
    },
    features: [
      'Worked unit economics and break-even examples',
      'Indian legal and tax basics in plain words',
      'Case studies and a 30-day launch plan',
    ],
    reviews: [],
  },
];

const BUNDLE_ITEMS = CATALOG.filter((b) => BUNDLE_BOOK_IDS.includes(b.id));
const FULL_PRICE = BUNDLE_ITEMS.reduce((sum, b) => sum + b.price, 0);

export const BUNDLE_DEAL = {
  id: 'placement-season-bundle',
  title: 'Placement Season Bundle',
  subtitle: `All ${BUNDLE_ITEMS.length} placement e-books together`,
  price: BUNDLE_PRICE,
  originalPrice: FULL_PRICE,
  savingsPercent: Math.round((1 - BUNDLE_PRICE / FULL_PRICE) * 100),
  description: 'The aptitude, coding and interview packs together at one price.',
  includedBookIds: [...BUNDLE_BOOK_IDS],
};

export const MULTI_BOOK_TIERS = [
  { count: BUNDLE_ITEMS.length, price: BUNDLE_PRICE, label: `All ${BUNDLE_ITEMS.length}` },
];

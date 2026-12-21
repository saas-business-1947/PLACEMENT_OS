import React from 'react';
import type { Book } from '../data/books';

/** Spine colour for each book, matched to the background of its cover. */
export const BOOK_ACCENTS: Record<string, string> = {
  'aptitude-pack': '#FFD23F',
  'coding-round-pack': '#0E0E10',
  'interview-answers-pack': '#EF4B33',
  'sql-dbms-pack': '#2340D9',
  'resume-job-hunt': '#F3EDE2',
  'first-job-guide': '#7FD1AE',
  'communication-skills': '#0B6E4F',
  'leadership-mentorship': '#F26B1D',
  'sales-persuasion': '#FF5FA2',
  entrepreneurship: '#00A6A6',
};

/** Short titles that fit on a narrow spine. */
const SPINE_LABELS: Record<string, string> = {
  'aptitude-pack': 'Aptitude',
  'coding-round-pack': 'Coding Round',
  'interview-answers-pack': 'Interview Answers',
  'sql-dbms-pack': 'SQL & DBMS',
  'resume-job-hunt': 'Resume & Job Hunt',
  'first-job-guide': 'First Job',
  'communication-skills': 'Communication',
  'leadership-mentorship': 'Leadership',
  'sales-persuasion': 'Sales',
  entrepreneurship: 'Starting Up',
};

export const accentOf = (bookId: string) => BOOK_ACCENTS[bookId] ?? '#3f3a33';

/** Dark ink on light spines, light ink on dark ones. */
export const inkOn = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#141414' : 'rgba(255,255,255,0.92)';
};

const spineTitle = (book: Book) => SPINE_LABELS[book.id] ?? book.title;

interface Book3DProps {
  book: Book;
  /** Cover width in pixels. Height follows the 3:4 cover ratio. */
  width?: number;
  /** Thickness of the book in pixels. */
  depth?: number;
  /** Resting angle around the vertical axis, in degrees. */
  rotateY?: number;
  rotateX?: number;
  /** Turn toward the reader on hover (needs a parent with the book3d-hover class). */
  shadow?: boolean;
  className?: string;
  /** Extra transform applied on top of the resting angle, for pointer tilt. */
  style?: React.CSSProperties;
}

export const Book3D: React.FC<Book3DProps> = ({
  book,
  width = 220,
  depth,
  rotateY = -28,
  rotateX = 4,
  shadow = true,
  className = '',
  style,
}) => {
  const height = Math.round((width * 4) / 3);
  const d = depth ?? Math.max(14, Math.round(width * 0.13));
  const vars = {
    '--w': `${width}px`,
    '--h': `${height}px`,
    '--d': `${d}px`,
    '--ry': `${rotateY}deg`,
    '--rx': `${rotateX}deg`,
    '--spine': accentOf(book.id),
    '--spine-ink': inkOn(accentOf(book.id)),
    ...style,
  } as React.CSSProperties;

  return (
    <div className={`book3d-scene ${className}`} style={vars}>
      {shadow && <div className="book3d-shadow" aria-hidden="true" />}
      <div className="book3d">
        <div className="book3d-front">
          <img src={book.coverImage} alt={`Cover of ${book.title}`} loading="lazy" draggable={false} />
        </div>
        <div className="book3d-spine" aria-hidden="true">
          <span>{spineTitle(book)}</span>
        </div>
        <div className="book3d-pages" aria-hidden="true" />
        <div className="book3d-top" aria-hidden="true" />
        <div className="book3d-back" aria-hidden="true" />
      </div>
    </div>
  );
};

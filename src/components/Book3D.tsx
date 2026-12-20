import React from 'react';
import type { Book } from '../data/books';

/** Spine colour for each book, matched to the top band of its cover. */
export const BOOK_ACCENTS: Record<string, string> = {
  'aptitude-pack': '#14532D',
  'coding-round-pack': '#0F172A',
  'interview-answers-pack': '#7C2D12',
};

export const accentOf = (bookId: string) => BOOK_ACCENTS[bookId] ?? '#3f3a33';

/** Short title for the spine, so it fits on a narrow book. */
const spineTitle = (book: Book) =>
  book.title.replace('Mass-Recruiter ', '').replace(' Pack', '');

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

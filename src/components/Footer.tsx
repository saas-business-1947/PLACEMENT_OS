import React from 'react';
import { BUSINESS } from '../config/business';
import { BOOKS } from '../data/books';
import { SpineMark } from './Navbar';

export const Footer: React.FC = () => {
  const links = [
    ['About us', '/about'],
    ['Contact', '/contact'],
    ['Pricing', '/pricing'],
    ['Refund policy', '/refund'],
    ['Terms', '/terms'],
    ['Privacy', '/privacy'],
  ];

  return (
    <footer className="bg-night text-stone-400">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-16 pb-10">
        <div className="grid md:grid-cols-12 gap-12 pb-14 border-b border-stone-800">
          <div className="md:col-span-6">
            <div className="flex items-end gap-2.5 text-stone-100">
              <SpineMark />
              <span className="font-editorial text-[22px] leading-none font-semibold tracking-tight">PlacementOS</span>
            </div>
            <p className="mt-5 text-[15px] leading-relaxed max-w-sm">
              PDF e-books for final-year students preparing for fresher hiring tests and interviews.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-stone-500 mb-4">The books</h3>
            <ul className="space-y-2.5 text-[14px]">
              {BOOKS.map((book) => (
                <li key={book.id}>
                  <a href="#catalog" className="hover:text-white transition-colors">{book.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-stone-500 mb-4">Help & policies</h3>
            <ul className="space-y-2.5 text-[14px]">
              {links.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="hover:text-white transition-colors">{label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between gap-3 text-[13px] text-stone-500">
          <span>
            © {new Date().getFullYear()} PlacementOS. Run by {BUSINESS.ownerName}.
          </span>
          <span>Prices in Indian Rupees · Payments by Razorpay</span>
        </div>
      </div>
    </footer>
  );
};

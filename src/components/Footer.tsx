import React from 'react';
import { BUSINESS } from '../config/business';
import { BOOKS } from '../data/books';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-stone-800">
          {/* Brand & Mission */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-white text-stone-900 flex items-center justify-center text-sm font-bold">
                P
              </span>
              <span className="font-editorial text-2xl font-bold tracking-tight text-white">
                PlacementOS
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed max-w-sm">
              The digital survival companion for final year Indian college students navigating placement drives, AI disruption, aptitude eliminations, and career stress.
            </p>
            <div className="text-xs text-stone-500 pt-2">
              All prices in Indian Rupees (INR ₹) · Delivered as PDF downloads.
            </div>
          </div>

          {/* Catalog Links */}
          <div className="md:col-span-2 space-y-3 text-xs">
            <div className="text-stone-200 font-bold uppercase tracking-wider text-[11px]">
              Placement Guides
            </div>
            <ul className="space-y-2 text-stone-400">
              {BOOKS.map((book) => (
                <li key={book.id}>
                  <a href="#catalog" className="hover:text-white transition-colors">{book.title}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Student Support */}
          <div className="md:col-span-2 space-y-3 text-xs">
            <div className="text-stone-200 font-bold uppercase tracking-wider text-[11px]">
              Help & policies
            </div>
            <ul className="space-y-2 text-stone-400">
              <li>
                <a href="/about" className="hover:text-white transition-colors">About us</a>
              </li>
              <li>
                <a href="/contact" className="hover:text-white transition-colors">Contact</a>
              </li>
              <li>
                <a href="/refund" className="hover:text-white transition-colors">Refund policy</a>
              </li>
              <li>
                <a href="/pricing" className="hover:text-white transition-colors">Pricing</a>
              </li>
              <li>
                <a href="/terms" className="hover:text-white transition-colors">Terms</a>
              </li>
              <li>
                <a href="/privacy" className="hover:text-white transition-colors">Privacy</a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div>
            © {new Date().getFullYear()} PlacementOS. Run by {BUSINESS.ownerName}.
          </div>
          <div className="flex items-center gap-6">
            <span>PDF download after payment</span>
            <span>·</span>
            <span>Secure payments by Razorpay</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

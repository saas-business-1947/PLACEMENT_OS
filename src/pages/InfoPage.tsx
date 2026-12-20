import React from 'react';
import { BUSINESS } from '../config/business';

export const InfoPage: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0c0c0e] text-stone-900 dark:text-stone-100">
    <header className="border-b border-stone-200 dark:border-stone-800">
      <div className="max-w-3xl mx-auto px-6 py-5 flex items-center justify-between">
        <a href="/" className="font-editorial text-xl font-bold">
          {BUSINESS.brand}
        </a>
        <a href="/" className="text-xs underline">
          Back to the store
        </a>
      </div>
    </header>
    <main className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="font-editorial text-3xl font-bold mb-6">{title}</h1>
      <div className="space-y-4 text-sm leading-relaxed text-stone-700 dark:text-stone-300 [&_h2]:font-semibold [&_h2]:text-base [&_h2]:text-stone-900 dark:[&_h2]:text-stone-100 [&_h2]:pt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline">
        {children}
      </div>
    </main>
    <footer className="border-t border-stone-200 dark:border-stone-800">
      <nav className="max-w-3xl mx-auto px-6 py-6 flex flex-wrap gap-4 text-xs text-stone-500">
        <a href="/about">About us</a>
        <a href="/contact">Contact</a>
        <a href="/pricing">Pricing</a>
        <a href="/terms">Terms</a>
        <a href="/privacy">Privacy</a>
        <a href="/refund">Refund policy</a>
      </nav>
    </footer>
  </div>
);

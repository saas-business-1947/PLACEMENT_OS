import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { BUNDLE_DEAL } from '../data/books';
import { formatPrice } from '../utils/format';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'Are these useful for Tier-2, Tier-3 and state university campus drives?',
    answer:
      'Yes. The books focus on the online aptitude tests, coding rounds and interviews used in mass fresher hiring, which students from every kind of college face. Read the free sample chapter first to see if the style suits you.',
  },
  {
    question: 'How do I pay with Google Pay, PhonePe or a card?',
    answer:
      'Checkout runs through Razorpay, which takes UPI (Google Pay, PhonePe, Paytm, BHIM and others), netbanking, and RuPay, Visa or Mastercard cards. The price you see is the price you pay.',
  },
  {
    question: 'What do I get, and can I read it on my phone?',
    answer:
      'Each book is a PDF that you can read on your phone, laptop or tablet, or print. There is no app to install and no lock on the file.',
  },
  {
    question: 'I have a test tomorrow morning. How fast do I get the book?',
    answer:
      'As soon as Razorpay confirms your payment, your download links appear on screen. We also email you a receipt and a link to your library, so you can download again later.',
  },
  {
    question: 'What is the refund policy?',
    answer:
      'If a book is not what you expected, email us within 7 days of buying with your order ID and we will refund the full amount. See the refund policy page for details.',
  },
  {
    question: 'How does the bundle work?',
    answer: `The bundle gives you the ${BUNDLE_DEAL.includedBookIds.length} placement e-books (aptitude, coding round and interview answers) for ${formatPrice(BUNDLE_DEAL.price, 'INR')} instead of ${formatPrice(
      BUNDLE_DEAL.originalPrice,
      'INR'
    )} bought separately. You keep the PDFs. The other books are sold on their own.`,
  },
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 grid md:grid-cols-12 gap-10">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-32">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-clay dark:text-orange-300 mb-4">Questions</p>
            <h2 className="font-editorial text-4xl font-medium tracking-[-0.015em] text-ink dark:text-stone-50">
              Before you buy
            </h2>
            <ul className="mt-6 space-y-2 text-[14px] text-ink-soft dark:text-stone-400">
              <li>PDF that opens on any phone or laptop</li>
              <li>No app, no account needed to read</li>
              <li>7-day refund if it isn't what you expected</li>
            </ul>
          </div>
        </div>

        <div className="md:col-span-8 border-t border-ink/80 dark:border-stone-600">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            return (
              <div key={faq.question} className="border-b border-rule dark:border-stone-800">
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full py-6 text-left flex items-start justify-between gap-6 cursor-pointer"
                >
                  <span className="font-editorial text-xl sm:text-[22px] leading-snug text-ink dark:text-stone-100">{faq.question}</span>
                  <Plus
                    className={`w-5 h-5 mt-1 shrink-0 text-ink-soft dark:text-stone-500 transition-transform duration-300 ${
                      isOpen ? 'rotate-45' : ''
                    }`}
                  />
                </button>
                <div
                  id={panelId}
                  className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-6 pr-10 text-[15px] leading-relaxed text-ink-soft dark:text-stone-400">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

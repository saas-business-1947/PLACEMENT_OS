import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Smartphone, Laptop, CheckCircle2 } from 'lucide-react';
import { BOOKS, BUNDLE_DEAL } from '../data/books';
import { formatPrice } from '../utils/format';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'Are these ebooks useful for Tier-2, Tier-3 and state university campus drives?',
    answer:
      'Yes. The books focus on the online aptitude tests, coding rounds and interviews used in mass fresher hiring, which students from every kind of college face. Read the free sample chapter first to see if the style suits you.',
  },
  {
    question: 'How do I pay in Indian currency (INR / ₹) with Google Pay or PhonePe?',
    answer:
      'We support all standard Indian digital payment methods including UPI (Google Pay, PhonePe, Paytm, CRED, BHIM), Netbanking, and RuPay/Visa/Mastercard debit and credit cards, through Razorpay. The price you see is the price you pay.',
  },
  {
    question: 'What file formats will I receive, and can I read them on my phone?',
    answer:
      'Each book is a PDF that you can read on your phone, laptop or tablet, or print. There is no app to install and no lock on the file.',
  },
  {
    question: 'I have an aptitude test or interview tomorrow morning. How fast do I get access?',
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
    answer:
      `The bundle gives you all ${BUNDLE_DEAL.includedBookIds.length} placement e-books (aptitude, coding round and interview answers) for ${formatPrice(BUNDLE_DEAL.price, 'INR')} instead of ${formatPrice(BUNDLE_DEAL.originalPrice, 'INR')} bought separately. You keep the PDFs. The career skills books are sold separately.`,
  },
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 md:py-24 border-t border-stone-200/80 dark:border-stone-800 transition-colors">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="text-xs uppercase tracking-wider text-amber-800 dark:text-amber-400 font-bold mb-2">
            Placement Prep Support
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-stone-900 dark:text-stone-100 mb-3">
            Frequently Asked Questions by Final Year Students
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto">
            Everything you need to know about formats, UPI payment, device compatibility, and campus relevance.
          </p>
        </div>

        {/* Quick Student Feature Box */}
        <div className="mb-10 p-6 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
          <div className="text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider mb-4">
            Device & Format Readiness
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-200/50 dark:border-stone-800">
              <div className="font-bold text-stone-900 dark:text-stone-100 mb-1">Mobile friendly</div>
              <p className="text-stone-600 dark:text-stone-400 leading-relaxed text-[11px]">
                Readable PDFs you can open on your phone during college transit.
              </p>
            </div>
            <div className="p-3.5 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-200/50 dark:border-stone-800">
              <div className="font-bold text-stone-900 dark:text-stone-100 mb-1">Laptop & Dual Monitor Study</div>
              <p className="text-stone-600 dark:text-stone-400 leading-relaxed text-[11px]">
                PDFs open on Windows, Mac and Linux with any PDF reader.
              </p>
            </div>
            <div className="p-3.5 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-200/50 dark:border-stone-800">
              <div className="font-bold text-stone-900 dark:text-stone-100 mb-1">No lock on the file</div>
              <p className="text-stone-600 dark:text-stone-400 leading-relaxed text-[11px]">
                No app or account needed to read. Download the PDF and keep it.
              </p>
            </div>
          </div>
        </div>

        {/* Accordion FAQ Items */}
        <div className="space-y-3">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="bg-white dark:bg-stone-900 rounded-xl border border-stone-200/80 dark:border-stone-800 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-stone-50/50 dark:hover:bg-stone-800/50 transition-colors"
                >
                  <span className="font-semibold text-stone-900 dark:text-stone-100 text-sm sm:text-base">
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-stone-500 dark:text-stone-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-stone-400 dark:text-stone-500 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed border-t border-stone-100 dark:border-stone-800">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

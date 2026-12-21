import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, DownloadLink, OrderConfirmation } from '../types';
import { formatPrice } from '../utils/format';
import { quote } from '../data/catalog';
import { BUSINESS } from '../config/business';
import { X, CheckCircle2, Download, ShieldCheck } from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  /** Kept for compatibility with App; the server works out the real price. */
  discountAmount: number;
  promoCode: string;
  onOrderComplete: (order: OrderConfirmation) => void;
}

/* Razorpay Checkout is loaded from Razorpay's own script. */
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: any) => void) => void };
  }
}

const loadRazorpay = () =>
  new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const inputClass =
  'w-full px-3 py-2 text-xs bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-700 rounded-lg text-stone-800 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-800 dark:focus:ring-orange-400';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, items, onOrderComplete }) => {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<OrderConfirmation | null>(null);

  // Same pricing as the server, for display only.
  const priceQuote = quote(items.map((item) => item.book.id));
  const unavailable = items.filter((item) => !item.book.available);

  const handleClose = () => {
    if (isProcessing) return; // a payment is in progress
    onClose();
    if (step === 'success') {
      setStep('form');
      setCompletedOrder(null);
    }
  };

  const verifyPayment = async (response: Record<string, string>) => {
    const res = await fetch('/api/verify-payment', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(response),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Payment could not be verified.');
    const order: OrderConfirmation = {
      orderId: data.orderId,
      customerName: name,
      email,
      items: data.items as DownloadLink[],
    };
    setCompletedOrder(order);
    onOrderComplete(order);
    setStep('success');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (unavailable.length) {
      setError('Some books in your bag are not available yet.');
      return;
    }
    setIsProcessing(true);

    try {
      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) throw new Error('Could not load the payment window. Check your connection.');

      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ bookIds: items.map((i) => i.book.id), name, email, phone }),
      });
      const order = await res.json();
      if (!res.ok) throw new Error(order.error || 'Could not start the payment.');

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: BUSINESS.brand,
        description: priceQuote.items.map((b) => b.title).join(', '),
        prefill: { name, email, contact: phone },
        theme: { color: '#1c1917' },
        handler: async (response: Record<string, string>) => {
          try {
            await verifyPayment(response);
          } catch (err) {
            setError(
              `${(err as Error).message} Your order ID is ${order.orderId}. If money left your account, email ${BUSINESS.supportEmail}.`
            );
          } finally {
            setIsProcessing(false);
          }
        },
        modal: { ondismiss: () => setIsProcessing(false) },
      });
      rzp.on('payment.failed', (r: any) => {
        setError(r?.error?.description || 'The payment failed. You have not been charged; please try again.');
        setIsProcessing(false);
      });
      rzp.open();
    } catch (err) {
      setError((err as Error).message);
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-stone-950/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="relative w-full max-w-2xl bg-paper dark:bg-stone-900 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden my-8 z-10 transition-colors"
          >
            <div className="px-6 py-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-950">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-stone-900 dark:text-stone-100">
                  {step === 'form' ? 'Checkout' : 'Payment received'}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {step === 'form'
                    ? 'Pay securely with UPI, card or netbanking through Razorpay.'
                    : 'Your PDFs are ready to download.'}
                </p>
              </div>
              <button
                onClick={handleClose}
                aria-label="Close checkout"
                className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {step === 'form' ? (
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                <div className="p-4 bg-white dark:bg-stone-950 rounded-xl border border-stone-200/80 dark:border-stone-800 text-xs space-y-1.5">
                  {priceQuote.items.map((b) => (
                    <div key={b.id} className="flex justify-between">
                      <span className="text-stone-700 dark:text-stone-300">{b.title}</span>
                      <span className="font-mono">{formatPrice(b.price, 'INR')}</span>
                    </div>
                  ))}
                  {priceQuote.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                      <span>Bundle price</span>
                      <span className="font-mono">-{formatPrice(priceQuote.discount, 'INR')}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-stone-100 dark:border-stone-800 text-base font-bold">
                    <span>Total</span>
                    <span className="font-mono text-emerald-800 dark:text-orange-400">
                      {formatPrice(priceQuote.total, 'INR')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="co-name" className="block text-xs text-stone-600 dark:text-stone-400 mb-1">
                      Your name *
                    </label>
                    <input id="co-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="co-email" className="block text-xs text-stone-600 dark:text-stone-400 mb-1">
                      Email for your receipt and download link *
                    </label>
                    <input id="co-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="co-phone" className="block text-xs text-stone-600 dark:text-stone-400 mb-1">
                      Phone (optional, for the payment window)
                    </label>
                    <input id="co-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
                  </div>
                </div>

                {error && (
                  <div role="alert" className="p-3 text-xs rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                    {error}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isProcessing || unavailable.length > 0 || priceQuote.items.length === 0}
                    className="w-full py-3.5 px-4 text-xs font-bold text-white dark:text-stone-950 bg-stone-900 hover:bg-stone-800 dark:bg-orange-400 dark:hover:bg-orange-300 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {isProcessing ? 'Waiting for payment…' : `Pay ${formatPrice(priceQuote.total, 'INR')}`}
                  </button>
                  <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-stone-400 dark:text-stone-500 text-center">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Payments by Razorpay. We never see your card or UPI details. {BUSINESS.refundDays}-day{' '}
                      <a href="/refund" className="underline">refund policy</a>.
                    </span>
                  </div>
                </div>
              </form>
            ) : (
              <div className="p-6 sm:p-8 space-y-6">
                <div className="text-center py-4">
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-editorial text-2xl font-bold text-stone-900 dark:text-stone-100 mb-1">
                    Thank you, {completedOrder?.customerName}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-300 max-w-md mx-auto">
                    Order <span className="font-mono font-bold">{completedOrder?.orderId}</span> is paid. We've emailed a
                    receipt and a library link to <span className="font-semibold">{completedOrder?.email}</span>, so you
                    can download again later.
                  </p>
                </div>

                <div className="space-y-3">
                  {completedOrder?.items.map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      rel="noopener"
                      className="p-4 bg-white dark:bg-stone-950 rounded-xl border border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-4 hover:border-stone-400"
                    >
                      <span className="font-editorial text-base font-semibold text-stone-900 dark:text-stone-100">{item.title}</span>
                      <span className="px-3 py-1.5 text-xs font-bold bg-stone-900 dark:bg-orange-400 text-white dark:text-stone-950 rounded-lg flex items-center gap-1.5">
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </span>
                    </a>
                  ))}
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">These links work for one hour.</p>
                </div>

                <button
                  onClick={handleClose}
                  className="w-full py-3 px-4 text-xs font-bold text-stone-800 dark:text-stone-200 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-lg transition-colors cursor-pointer"
                >
                  Back to the store
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

import React from 'react';
import { BUSINESS } from '../config/business';
import { BOOKS, BUNDLE_DEAL } from '../data/books';
import { formatPrice } from '../utils/format';
import { InfoPage } from './InfoPage';

const Updated = () => <p className="text-xs text-stone-500">Last updated: {BUSINESS.lastUpdated}</p>;

export const AboutPage = () => (
  <InfoPage title="About us">
    <p>
      {BUSINESS.brand} sells short, practical e-books for college students preparing for campus and off-campus
      fresher hiring: aptitude tests, coding rounds and interviews.
    </p>
    <p>
      {BUSINESS.brand} is run by {BUSINESS.ownerName}, based in {BUSINESS.address}. Every book is written and checked
      by us. Practice questions are written in the style of common fresher tests and are not copied from real exam
      papers.
    </p>
    <p>
      Questions or problems with an order? Email <a href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>.
    </p>
  </InfoPage>
);

export const ContactPage = () => (
  <InfoPage title="Contact us">
    <p>We answer every message {BUSINESS.responseTime}.</p>
    <ul>
      <li>
        Email: <a href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>
      </li>
      <li>Phone: {BUSINESS.phone}</li>
      <li>Address: {BUSINESS.address}</li>
      <li>Owner: {BUSINESS.ownerName}</li>
    </ul>
    <p>For a problem with an order, include your order ID from the receipt email.</p>
  </InfoPage>
);

export const PricingPage = () => (
  <InfoPage title="Pricing">
    <p>All prices are in Indian Rupees and are the full amount you pay. There are no delivery charges.</p>
    <ul>
      {BOOKS.map((b) => (
        <li key={b.id}>
          {b.title}: {formatPrice(b.price, 'INR')}
          {b.available ? '' : ' (coming soon)'}
        </li>
      ))}
      <li>
        {BUNDLE_DEAL.title} (all {BUNDLE_DEAL.includedBookIds.length} placement books): {formatPrice(BUNDLE_DEAL.price, 'INR')}
      </li>
    </ul>
    <p>Each purchase is a one-time payment for a PDF you can keep. There are no subscriptions.</p>
  </InfoPage>
);

export const TermsPage = () => (
  <InfoPage title="Terms and conditions">
    <Updated />
    <p>
      These terms apply when you use {BUSINESS.website} or buy from {BUSINESS.brand}, which is run by{' '}
      {BUSINESS.ownerName}.
    </p>
    <h2>What you buy</h2>
    <p>
      You buy a digital e-book delivered as a PDF download. After payment you get download links on screen and by
      email. Nothing is shipped.
    </p>
    <h2>Your licence</h2>
    <p>
      The PDF is for your own personal study. You may keep it, read it on any of your devices and print it for
      yourself. You may not resell it, share it publicly, upload it to other sites or pass it on to others.
    </p>
    <h2>Payments</h2>
    <p>
      Payments are processed by Razorpay. We do not see or store your card or UPI details. Prices are shown in
      Indian Rupees.
    </p>
    <h2>No guarantee of results</h2>
    <p>
      Our books help you prepare. We cannot promise that you will clear any test or get any job, and we are not
      linked to any company whose hiring tests we describe.
    </p>
    <h2>Refunds</h2>
    <p>
      See our <a href="/refund">refund policy</a>.
    </p>
    <h2>Contact</h2>
    <p>
      Email <a href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>. These terms are governed by the
      laws of India.
    </p>
  </InfoPage>
);

export const PrivacyPage = () => (
  <InfoPage title="Privacy policy">
    <Updated />
    <h2>What we collect</h2>
    <ul>
      <li>Your name and email address, so we can send your receipt and download links.</li>
      <li>Your phone number, only if you choose to give it.</li>
      <li>Your email address if you join our waiting list, so we can tell you when sales open. Ask us and we'll remove it.</li>
      <li>Order details: which books you bought, the amount and the payment reference from Razorpay.</li>
    </ul>
    <p>We never see or store your card number, UPI PIN or bank details. Razorpay handles the payment.</p>
    <h2>Who we share it with</h2>
    <ul>
      <li>Razorpay, to take the payment.</li>
      <li>Supabase, where orders are stored, and Resend, which sends our emails.</li>
    </ul>
    <p>We do not sell your data or share it for advertising.</p>
    <h2>Your cart</h2>
    <p>Your cart and saved books are stored only in your own browser.</p>
    <h2>Your choices</h2>
    <p>
      To see or delete the data we hold about you, email{' '}
      <a href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>. We keep order records as long as the law
      requires for accounts and tax.
    </p>
  </InfoPage>
);

export const RefundPage = () => (
  <InfoPage title="Cancellation and refund policy">
    <Updated />
    <p>
      If a book isn't what you expected, email <a href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>{' '}
      within {BUSINESS.refundDays} days of buying, with your order ID. We will refund the full amount to your original
      payment method.
    </p>
    <ul>
      <li>Refunds are processed within 5 to 7 working days of your request being approved.</li>
      <li>If you were charged but did not receive your download links, email us and we will send them or refund you.</li>
      <li>If you were charged twice for the same order, we refund the extra payment.</li>
    </ul>
    <p>Because the books are digital, there is nothing to cancel or return after the download links are sent.</p>
  </InfoPage>
);

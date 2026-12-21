import type { ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {
  AboutPage,
  ContactPage,
  PricingPage,
  PrivacyPage,
  RefundPage,
  TermsPage,
} from './pages/PolicyPages';
import { LibraryPage } from './pages/LibraryPage';

// Tiny path router: Cloudflare Pages serves index.html for these paths.
const routes: Record<string, () => ReactElement> = {
  '/about': AboutPage,
  '/contact': ContactPage,
  '/pricing': PricingPage,
  '/terms': TermsPage,
  '/privacy': PrivacyPage,
  '/refund': RefundPage,
  '/library': LibraryPage,
};

const path = window.location.pathname.replace(/\/+$/, '') || '/';
const Page = routes[path];

createRoot(document.getElementById('root')!).render(Page ? <Page /> : <App />);

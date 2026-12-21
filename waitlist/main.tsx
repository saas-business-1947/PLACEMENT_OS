import { createRoot } from 'react-dom/client';
import './waitlist.css';
import { WaitlistPage } from './WaitlistPage';
import { PrivacyPage } from './PrivacyPage';

const path = window.location.pathname.replace(/\/+$/, '') || '/';
const Page = path === '/privacy' ? PrivacyPage : WaitlistPage;

createRoot(document.getElementById('root')!).render(<Page />);

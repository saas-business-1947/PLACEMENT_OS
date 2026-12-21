import { Book } from './data/books';

export type Currency = 'INR';

export interface CartItem {
  book: Book;
  quantity: number;
  format: string;
}

export interface ReaderSettings {
  theme: 'paper' | 'sepia' | 'dark';
  fontSize: 'sm' | 'base' | 'lg' | 'xl';
  fontFamily: 'serif' | 'sans';
}

export interface DownloadLink {
  id: string;
  title: string;
  url: string;
}

export interface OrderConfirmation {
  orderId: string;
  customerName: string;
  email: string;
  items: DownloadLink[];
}

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

// The waiting-list page is its own small site, hosted as a separate
// Cloudflare Pages project (placementos-waitinglist). Build: npm run build:waitlist
export default defineConfig({
  root: path.resolve(import.meta.dirname, 'waitlist'),
  publicDir: path.resolve(import.meta.dirname, 'waitlist/public'),
  plugins: [react(), tailwindcss()],
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist-waitlist'),
    emptyOutDir: true,
  },
});

// Fails the waitlist build if anything but the one free sample PDF, or a
// secret-looking string, ends up in the public waitlist site.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('../dist-waitlist/', import.meta.url).pathname;
const allowedPdf = new Set(['sample/aptitude-percentages.pdf']);
const secretPatterns = [/sb_secret_[A-Za-z0-9_-]+/, /service_role/, /rzp_(live|test)_[A-Za-z0-9]{10,}/, /re_[A-Za-z0-9]{20,}/];
const problems = [];

const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = relative(root, full);
    if (statSync(full).isDirectory()) { walk(full); continue; }
    if (/\.(pdf|epub|mobi|docx|zip|map)$/i.test(name) && !allowedPdf.has(rel)) problems.push(`not allowed: ${rel}`);
    if (rel.endsWith('.pdf') && statSync(full).size > 400_000) problems.push(`sample too big: ${rel}`);
    if (/\.(js|html|css|json|txt)$/i.test(name)) {
      const text = readFileSync(full, 'utf8');
      for (const re of secretPatterns) if (re.test(text)) problems.push(`secret-like text in ${rel}`);
    }
  }
};
walk(root);
if (problems.length) {
  console.error('Waitlist build check failed:\n' + problems.join('\n'));
  process.exit(1);
}
console.log('Waitlist build check: only the free sample, no secrets.');

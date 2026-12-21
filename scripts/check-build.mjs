// Runs after `vite build`. Fails the build if a book file or a secret would be
// published with the public website, where anyone could download it for free.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const BLOCKED_EXT = new Set(['.pdf', '.epub', '.mobi', '.docx', '.zip']);
const SECRET_PATTERNS = [
  /SUPABASE_SERVICE_ROLE_KEY/,
  /RAZORPAY_KEY_SECRET/,
  /RAZORPAY_WEBHOOK_SECRET/,
  /RESEND_API_KEY/,
  /\bre_[A-Za-z0-9]{20,}/, // Resend key
  /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]*cm9sZSI6InNlcnZpY2Vfcm9sZ/, // Supabase service_role JWT
];

const problems = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else {
      if (BLOCKED_EXT.has(extname(name).toLowerCase())) problems.push(`Book or document file in the public site: ${path}`);
      if (['.js', '.html', '.css', '.json', '.txt', '.map'].includes(extname(name))) {
        const text = readFileSync(path, 'utf8');
        for (const re of SECRET_PATTERNS) if (re.test(text)) problems.push(`Possible secret (${re.source.slice(0, 30)}) in ${path}`);
      }
    }
  }
};

for (const dir of ['public', 'dist']) {
  try {
    walk(dir);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
}

if (problems.length) {
  console.error('\nBuild blocked:\n- ' + problems.join('\n- ') + '\n');
  console.error('Book PDFs belong in the private Supabase "books" bucket, and secrets only in Cloudflare settings.\n');
  process.exit(1);
}
console.log('Build check: no book files or secrets in the public site.');

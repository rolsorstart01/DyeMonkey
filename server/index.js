// Dye Monkey server.
// - Shop API: Razorpay checkout (Key Secret stays here), saves orders to Supabase.
// - Admin API (/api/admin): password sign-in, orders, shipping, refunds, inventory...
// - In production it also serves the built React site from /dist.
import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { store, razorpayWebhook } from './store.js';
import { admin } from './admin.js';
import { dbConfigured } from './lib/db.js';
import { razorpay } from './lib/razorpay.js';
import { rateLimit, securityHeaders } from './lib/security.js';

const PORT = Number(process.env.PORT) || 5000;
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Only the site itself (and the Vite dev server) may call the API from a browser.
const origins = [
  ...(process.env.CORS_ORIGINS || 'http://localhost:5173').split(','),
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
].filter(Boolean).map((s) => s.trim());
app.use('/api', cors({ origin: (o, cb) => cb(null, !o || origins.includes(o)) }));

app.use(securityHeaders);

// Per-IP limits on the public endpoints that cost money or can be used to guess data.
const MIN = 60_000;
app.use('/api/create-order', rateLimit({ name: 'create-order', max: 15, windowMs: 10 * MIN }));
app.use('/api/verify-payment', rateLimit({ name: 'verify', max: 30, windowMs: 10 * MIN }));
app.use('/api/quote', rateLimit({ name: 'quote', max: 60, windowMs: MIN }));
app.use('/api/track', rateLimit({ name: 'track', max: 20, windowMs: 15 * MIN, message: 'Too many lookups. Please try again in 15 minutes.' }));
app.use('/api/admin/login', rateLimit({ name: 'admin-login', max: 20, windowMs: 15 * MIN }));

// Webhook needs the raw body for its signature, so it comes before express.json.
app.post('/api/razorpay/webhook', express.raw({ type: 'application/json', limit: '200kb' }), razorpayWebhook);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, keysConfigured: Boolean(razorpay), database: dbConfigured }));
app.use('/api/admin', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
}, admin);
app.use('/api', store);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

export default app;

// On Vercel, api/index.js imports this app and Vercel serves the built site.
// Everywhere else (npm start / npm run dev) this file runs the server itself.
if (!process.env.VERCEL) {
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
  app.use(express.static(dist));
  app.get(/^\/(?!api\/).*/, (_req, res, next) => res.sendFile(path.join(dist, 'index.html'), (err) => err && next()));
  app.listen(PORT, () => console.log(`[dye-monkey] server on http://localhost:${PORT}  (admin: /admin)`));
}

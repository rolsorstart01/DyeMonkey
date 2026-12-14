// Dye Monkey payment server.
// Creates Razorpay orders and verifies payment signatures. The Key Secret stays here and
// never reaches the browser. In production it also serves the built React site from /dist.
import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import Razorpay from 'razorpay';
import { productById } from '../src/data/products.js';

const KEY_ID = process.env.VITE_RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const PORT = Number(process.env.PORT) || 5000;

if (!KEY_ID || !KEY_SECRET) {
  console.warn(
    '\n[dye-monkey] Razorpay keys are missing. Copy .env.example to .env and set ' +
      'VITE_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Payments will fail until then.\n'
  );
}

const razorpay = KEY_ID && KEY_SECRET ? new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET }) : null;

const app = express();
app.use(cors());
app.use(express.json({ limit: '50kb' }));

const clean = (v, max = 300) => String(v ?? '').trim().slice(0, max);

// The total is always worked out here from the catalogue, never trusted from the browser.
function priceCart(items) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Your bag is empty.');
  if (items.length > 50) throw new Error('Too many items.');
  let total = 0;
  const lines = items.map(({ id, qty }) => {
    const product = productById[id];
    const quantity = Math.floor(Number(qty));
    if (!product) throw new Error(`Unknown product ${id}.`);
    if (product.price == null) throw new Error(`${product.name} is price on request.`);
    if (!(quantity >= 1 && quantity <= 10)) throw new Error('Quantity must be between 1 and 10.');
    total += product.price * quantity;
    return `${product.id} x${quantity}`;
  });
  return { total, summary: lines.join(', ') };
}

app.get('/api/health', (_req, res) => res.json({ ok: true, keysConfigured: Boolean(razorpay) }));

app.post('/api/create-order', async (req, res) => {
  try {
    if (!razorpay) return res.status(500).json({ error: 'Payments are not configured yet.' });
    const { items, customer = {} } = req.body ?? {};
    const { total, summary } = priceCart(items);

    const order = await razorpay.orders.create({
      amount: total * 100, // paise
      currency: 'INR',
      receipt: `dm_${Date.now()}`,
      notes: {
        items: clean(summary, 250),
        name: clean(customer.name, 100),
        phone: clean(customer.phone, 20),
        email: clean(customer.email, 100),
        address: clean(customer.address, 250),
      },
    });

    res.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (err) {
    const message = err?.error?.description || err.message || 'Could not create the order.';
    console.error('[create-order]', message);
    res.status(400).json({ error: message });
  }
});

app.post('/api/verify-payment', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
  if (!KEY_SECRET || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Missing payment details.' });
  }
  const expected = crypto
    .createHmac('sha256', KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(razorpay_signature));
  const verified = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!verified) return res.status(400).json({ verified: false, error: 'Signature mismatch.' });
  console.log(`[payment] verified ${razorpay_payment_id} for ${razorpay_order_id}`);
  res.json({ verified: true, paymentId: razorpay_payment_id, orderId: razorpay_order_id });
});

// Serve the built site (npm run build && npm start)
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
app.use(express.static(dist));
app.get(/^\/(?!api\/).*/, (_req, res, next) =>
  res.sendFile(path.join(dist, 'index.html'), (err) => err && next())
);

app.listen(PORT, () => console.log(`[dye-monkey] payment server on http://localhost:${PORT}`));

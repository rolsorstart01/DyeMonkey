// Public shop API: catalogue overrides, bag quotes, Razorpay checkout, order tracking.
import express from 'express';
import { products } from '../src/data/products.js';
import { clearInventoryCache, db, getInventory, getSettings, q } from './lib/db.js';
import { clean, effectiveProduct, priceCart } from './lib/pricing.js';
import { KEY_SECRET, WEBHOOK_SECRET, hmac, razorpay, safeEqualHex } from './lib/razorpay.js';
import { emailConfigured, sendEmail, template } from './lib/email.js';

export const store = express.Router();

const fail = (res, err, fallback) => {
  const message = err?.error?.description || err.message || fallback;
  res.status(err.status || 400).json({ error: message });
};

// What the shop needs on top of src/data/products.js: price changes, stock, hidden items.
store.get('/catalog', async (_req, res) => {
  try {
    const inv = await getInventory();
    const settings = await getSettings();
    const overrides = {};
    for (const p of products) {
      if (!inv[p.id]) continue;
      const e = effectiveProduct(p, inv);
      overrides[p.id] = { price: e.price, compareAt: e.compareAt, stock: e.stock, low: e.lowStockThreshold, hidden: e.hidden, featured: e.featured };
    }
    res.set('Cache-Control', 'public, max-age=15');
    res.json({ overrides, shipping: { flatFee: settings.shipping.flat_fee || 0, freeAbove: settings.shipping.free_above || 0 } });
  } catch (err) {
    fail(res, err, 'Could not load the catalogue.');
  }
});

store.post('/quote', async (req, res) => {
  try {
    const { items, coupon } = req.body ?? {};
    const p = await priceCart(items, coupon);
    res.json({ subtotal: p.subtotal, discount: p.discount, shipping: p.shipping, total: p.total, coupon: p.coupon });
  } catch (err) {
    fail(res, err, 'Could not price the bag.');
  }
});

store.post('/create-order', async (req, res) => {
  try {
    if (!razorpay) return res.status(500).json({ error: 'Payments are not configured yet.' });
    const { items, customer = {}, coupon } = req.body ?? {};
    const c = {
      name: clean(customer.name, 100),
      email: clean(customer.email, 120).toLowerCase(),
      phone: clean(customer.phone, 20),
      address: clean(customer.address, 300),
      city: clean(customer.city, 60),
      state: clean(customer.state, 60),
      pincode: clean(customer.pincode, 10),
      note: clean(customer.note, 300),
    };
    if (!c.name || !/^\S+@\S+\.\S+$/.test(c.email) || !c.address) throw new Error('Please fill in your name, email and address.');
    if (c.pincode && !/^\d{6}$/.test(c.pincode)) throw new Error('Pincode should be 6 digits.');

    const priced = await priceCart(items, coupon);
    const summary = priced.lines.map((l) => `${l.product.id} x${l.quantity}`).join(', ');

    const order = await razorpay.orders.create({
      amount: priced.total * 100, // paise
      currency: 'INR',
      receipt: `dm_${Date.now()}`,
      notes: { items: clean(summary, 250), name: c.name, phone: c.phone, email: c.email, address: clean(`${c.address}, ${c.city} ${c.pincode}`, 250) },
    });

    let orderNumber = null;
    if (db) {
      const [cust] = await q(
        db.from('dm_customers')
          .upsert({ email: c.email, name: c.name, phone: c.phone, address: c.address, city: c.city, state: c.state, pincode: c.pincode }, { onConflict: 'email' })
          .select('id')
      );
      const [row] = await q(
        db.from('dm_orders').insert({
          customer_id: cust?.id,
          customer_name: c.name,
          customer_email: c.email,
          customer_phone: c.phone,
          shipping_address: c.address,
          shipping_city: c.city,
          shipping_state: c.state,
          pincode: c.pincode,
          gift_note: c.note || null,
          subtotal: priced.subtotal,
          discount: priced.discount,
          shipping_fee: priced.shipping,
          total: priced.total,
          coupon_code: priced.coupon?.code || null,
          razorpay_order_id: order.id,
        }).select('id,order_number')
      );
      orderNumber = row.order_number;
      await q(
        db.from('dm_order_items').insert(
          priced.lines.map((l) => ({
            order_id: row.id,
            product_id: l.product.id,
            name: l.product.name,
            description: l.product.desc,
            image: l.product.image,
            unit_price: l.product.price,
            quantity: l.quantity,
            line_total: l.lineTotal,
          }))
        )
      );
      await q(db.from('dm_order_events').insert({ order_id: row.id, kind: 'system', to_status: 'pending', message: 'Checkout started', actor: 'customer' }));
    }

    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, orderNumber, total: priced.total });
  } catch (err) {
    console.error('[create-order]', err.message);
    fail(res, err, 'Could not create the order.');
  }
});

async function markPaid(razorpayOrderId, paymentId) {
  if (!db) return null;
  const { data, error } = await db.rpc('dm_mark_order_paid', { p_razorpay_order_id: razorpayOrderId, p_payment_id: paymentId });
  if (error) {
    console.error('[mark-paid]', error.message);
    return null;
  }
  const order = Array.isArray(data) ? data[0] : data;
  clearInventoryCache(); // stock just changed
  // Confirmation email (best effort, once).
  try {
    const settings = await getSettings();
    if (emailConfigured && settings.notifications.email_on_paid && order) {
      const already = await q(db.from('dm_order_events').select('id').eq('order_id', order.id).eq('kind', 'email').ilike('message', 'Order confirmation%').limit(1));
      if (!already.length) {
        const items = await q(db.from('dm_order_items').select('*').eq('order_id', order.id));
        await sendEmail(order.customer_email, template('paid', order, { items }));
        await db.from('dm_order_events').insert({ order_id: order.id, kind: 'email', message: 'Order confirmation emailed', actor: 'system' });
      }
    }
  } catch (e) {
    console.warn('[email] confirmation', e.message);
  }
  return order;
}

store.post('/verify-payment', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
  if (!KEY_SECRET || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Missing payment details.' });
  }
  const expected = hmac(KEY_SECRET, `${razorpay_order_id}|${razorpay_payment_id}`);
  if (!safeEqualHex(expected, razorpay_signature)) return res.status(400).json({ verified: false, error: 'Signature mismatch.' });

  console.log(`[payment] verified ${razorpay_payment_id} for ${razorpay_order_id}`);
  const order = await markPaid(razorpay_order_id, razorpay_payment_id);
  res.json({ verified: true, paymentId: razorpay_payment_id, orderId: razorpay_order_id, orderNumber: order?.order_number || null });
});

// Razorpay webhook (Dashboard → Settings → Webhooks, events payment.captured and
// payment.failed). Catches payments where the customer closed the tab before
// /verify-payment ran. Needs RAZORPAY_WEBHOOK_SECRET. Mounted with a raw body.
export async function razorpayWebhook(req, res) {
  if (!WEBHOOK_SECRET) return res.status(503).json({ error: 'Webhook secret not set.' });
  const raw = req.body instanceof Buffer ? req.body.toString('utf8') : '';
  if (!safeEqualHex(hmac(WEBHOOK_SECRET, raw), req.get('x-razorpay-signature'))) return res.status(400).json({ error: 'Bad signature.' });
  try {
    const event = JSON.parse(raw);
    const p = event?.payload?.payment?.entity;
    if (event.event === 'payment.captured' && p?.order_id) await markPaid(p.order_id, p.id);
    if (event.event === 'payment.failed' && p?.order_id && db) {
      await db.from('dm_orders').update({ payment_status: 'failed' }).eq('razorpay_order_id', p.order_id).eq('payment_status', 'created');
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('[webhook]', err.message);
    res.status(400).json({ error: 'Bad payload.' });
  }
}

// Customer order tracking: needs the order number AND the email on the order.
store.get('/track', async (req, res) => {
  try {
    if (!db) return res.status(503).json({ error: 'Order tracking is not available yet.' });
    const number = clean(req.query.order, 20).toUpperCase();
    const email = clean(req.query.email, 120).toLowerCase();
    if (!number || !email) return res.status(400).json({ error: 'Enter your order number and email.' });
    const rows = await q(
      db.from('dm_orders')
        .select('id,order_number,status,payment_status,customer_email,customer_name,total,courier,tracking_number,tracking_url,created_at,paid_at,packed_at,shipped_at,delivered_at,dm_order_items(name,quantity,image,line_total)')
        .eq('order_number', number)
        .limit(1)
    );
    const o = rows[0];
    if (!o || o.customer_email.toLowerCase() !== email) return res.status(404).json({ error: 'We could not find that order. Check the number and email.' });
    const { id, customer_email, ...safe } = o;
    res.json({ ...safe, customer_name: o.customer_name.split(' ')[0] });
  } catch (err) {
    fail(res, err, 'Could not look up the order.');
  }
});

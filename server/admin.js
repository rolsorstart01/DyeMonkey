// Admin API. Every route except /login needs a valid admin token, and all reads
// and writes go through the service-role Supabase client on this server.
import express from 'express';
import { products, productById, categories } from '../src/data/products.js';
import { STATUSES, canMove, trackingUrl, COURIERS } from '../src/shared/fulfilment.js';
import { checkPassword, clearFailures, clearSessionCookie, issueToken, loginAllowed, recordFailure, requireAdmin, setSessionCookie } from './lib/auth.js';
import { audit, clearInventoryCache, clearSettingsCache, db, dbConfigured, getInventory, getSettings, q, requireDb } from './lib/db.js';
import { clean, effectiveProduct } from './lib/pricing.js';
import { razorpay } from './lib/razorpay.js';
import { emailConfigured, sendEmail, template } from './lib/email.js';
import { createShipment, shiprocketConfigured } from './lib/shiprocket.js';
import { WEBHOOK_SECRET } from './lib/razorpay.js';

export const admin = express.Router();
const ACTOR = 'admin';

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error('[admin]', req.method, req.path, err.message);
    res.status(err.status || 400).json({ error: err?.error?.description || err.message || 'Something went wrong.' });
  }
};
const bad = (msg, status = 400) => Object.assign(new Error(msg), { status });
const ipOf = (req) => req.ip || req.socket?.remoteAddress || '';
const int = (v, def = 0) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : def);

// ---------- auth ----------
admin.post('/login', wrap(async (req, res) => {
  const ip = ipOf(req);
  if (!loginAllowed(ip)) throw bad('Too many attempts. Try again in 15 minutes.', 429);
  if (!checkPassword(String(req.body?.password ?? ''))) {
    recordFailure(ip);
    await audit('unknown', 'login.failed', 'admin', null, null, ip);
    throw bad('That password is not right.', 401);
  }
  clearFailures(ip);
  await audit(ACTOR, 'login', 'admin', null, null, ip);
  const { token, expiresInHours } = issueToken();
  setSessionCookie(req, res, token);
  res.json({ ok: true, expiresInHours });
}));

admin.post('/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

admin.use(requireAdmin);

admin.get('/session', (req, res) => res.json({ ok: true, exp: req.admin.exp, dbConfigured }));

admin.get('/integrations', wrap(async (_req, res) => {
  res.json({
    supabase: dbConfigured,
    razorpay: Boolean(razorpay),
    razorpayWebhook: Boolean(WEBHOOK_SECRET),
    email: emailConfigured,
    shiprocket: shiprocketConfigured,
    couriers: Object.keys(COURIERS),
  });
}));

// ---------- helpers ----------
async function loadOrder(id) {
  const rows = await q(requireDb().from('dm_orders').select('*').eq('id', id).limit(1));
  if (!rows.length) throw bad('Order not found.', 404);
  return rows[0];
}
const event = (order_id, kind, message, extra = {}) =>
  q(requireDb().from('dm_order_events').insert({ order_id, kind, message, actor: ACTOR, ...extra }));

async function notify(order, kind, extra) {
  if (!emailConfigured) return false;
  try {
    await sendEmail(order.customer_email, template(kind, order, extra));
    await event(order.id, 'email', `Emailed customer: ${template(kind, order, extra).subject}`);
    return true;
  } catch (e) {
    await event(order.id, 'email', `Email failed: ${e.message}`);
    return false;
  }
}

const STAMP = { packed: 'packed_at', shipped: 'shipped_at', delivered: 'delivered_at', cancelled: 'cancelled_at', paid: 'paid_at' };

async function changeStatus(order, to, { notifyCustomer = true, note } = {}) {
  if (order.status === to) return order;
  if (!canMove(order.status, to)) throw bad(`Can't move an order from ${order.status} to ${to}.`);
  const patch = { status: to };
  if (STAMP[to] && !order[STAMP[to]]) patch[STAMP[to]] = new Date().toISOString();
  if (to === 'paid' && order.payment_status === 'created') patch.payment_status = 'paid';
  const [updated] = await q(requireDb().from('dm_orders').update(patch).eq('id', order.id).select('*'));
  if (to === 'cancelled' && ['paid', 'packed'].includes(order.status)) {
    await q(requireDb().rpc('dm_restock_order', { p_order_id: order.id }));
    clearInventoryCache();
  }
  await event(order.id, 'status', note || null, { from_status: order.status, to_status: to });
  await audit(ACTOR, 'order.status', 'order', order.order_number, { from: order.status, to });
  const settings = await getSettings();
  if (notifyCustomer && to === 'shipped' && settings.notifications.email_on_shipped) await notify(updated, 'shipped');
  if (notifyCustomer && to === 'delivered' && settings.notifications.email_on_delivered) await notify(updated, 'delivered');
  return updated;
}

function applyFilters(query, f) {
  if (f.status && STATUSES.includes(f.status)) query = query.eq('status', f.status);
  if (f.status === 'open') query = query.in('status', ['paid', 'packed']);
  if (f.status === 'abandoned') query = query.eq('status', 'pending');
  if (f.payment) query = query.eq('payment_status', f.payment);
  if (f.priority === '1') query = query.eq('priority', true);
  if (f.source) query = query.eq('source', f.source);
  if (f.from) query = query.gte('created_at', new Date(f.from).toISOString());
  if (f.to) query = query.lte('created_at', new Date(new Date(f.to).getTime() + 86_399_999).toISOString());
  if (f.tag) query = query.contains('tags', [clean(f.tag, 30)]);
  const s = clean(f.q, 80).replace(/[,()*\\%]/g, ' ').trim();
  if (s) {
    const like = `*${s}*`;
    query = query.or(
      ['order_number', 'customer_name', 'customer_email', 'customer_phone', 'tracking_number', 'pincode', 'shipping_city']
        .map((c) => `${c}.ilike.${like}`)
        .join(',')
    );
  }
  if (!f.status) query = query.neq('status', 'pending'); // hide abandoned checkouts from "All"
  return query;
}

// ---------- overview / dashboard ----------
admin.get('/overview', wrap(async (req, res) => {
  const days = Math.min(365, Math.max(1, int(req.query.days, 30)));
  if (!db) return res.json({ empty: true, days });
  const since = new Date(Date.now() - days * 86400_000);
  const prevSince = new Date(since.getTime() - days * 86400_000);

  const paidCols = 'id,order_number,customer_id,customer_name,total,refunded_amount,discount,status,payment_status,paid_at,created_at';
  const [cur, prev, queue, abandoned, recent, inv] = await Promise.all([
    q(db.from('dm_orders').select(paidCols).gte('paid_at', since.toISOString()).not('paid_at', 'is', null).limit(5000)),
    q(db.from('dm_orders').select('total,refunded_amount').gte('paid_at', prevSince.toISOString()).lt('paid_at', since.toISOString()).limit(5000)),
    q(db.from('dm_orders').select('status,priority,paid_at').in('status', ['paid', 'packed'])),
    q(db.from('dm_orders').select('id,total', { count: 'exact' }).eq('status', 'pending').gte('created_at', since.toISOString()).lt('created_at', new Date(Date.now() - 3600_000).toISOString())),
    q(db.from('dm_orders').select('id,order_number,customer_name,total,status,created_at,priority').neq('status', 'pending').order('created_at', { ascending: false }).limit(8)),
    getInventory(true),
  ]);

  const net = (o) => o.total - (o.refunded_amount || 0);
  const revenue = cur.reduce((n, o) => n + net(o), 0);
  const prevRevenue = prev.reduce((n, o) => n + net(o), 0);

  const byDay = {};
  for (let i = days - 1; i >= 0; i--) byDay[new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10)] = { revenue: 0, orders: 0 };
  for (const o of cur) {
    const d = (o.paid_at || o.created_at).slice(0, 10);
    if (byDay[d]) { byDay[d].revenue += net(o); byDay[d].orders += 1; }
  }

  const ids = cur.map((o) => o.id);
  let top = [];
  if (ids.length) {
    const items = await q(db.from('dm_order_items').select('product_id,name,image,quantity,line_total').in('order_id', ids.slice(0, 1000)));
    const agg = {};
    for (const i of items) {
      agg[i.product_id] ??= { id: i.product_id, name: i.name, image: i.image, units: 0, revenue: 0 };
      agg[i.product_id].units += i.quantity;
      agg[i.product_id].revenue += i.line_total;
    }
    top = Object.values(agg).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  }

  const customers = {};
  for (const o of cur) if (o.customer_id) customers[o.customer_id] = (customers[o.customer_id] || 0) + 1;
  const custCount = Object.keys(customers).length;
  const repeat = Object.values(customers).filter((n) => n > 1).length;

  const lowStock = products
    .map((p) => effectiveProduct(p, inv))
    .filter((p) => p.stock != null && p.stock <= p.lowStockThreshold && !p.hidden)
    .map((p) => ({ id: p.id, name: p.name, image: p.image, stock: p.stock }))
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 10);

  const late = queue.filter((o) => o.paid_at && Date.now() - new Date(o.paid_at) > 2 * 86400_000).length;

  res.json({
    days,
    revenue,
    prevRevenue,
    orders: cur.length,
    aov: cur.length ? Math.round(revenue / cur.length) : 0,
    discounts: cur.reduce((n, o) => n + (o.discount || 0), 0),
    refunds: cur.reduce((n, o) => n + (o.refunded_amount || 0), 0),
    toPack: queue.filter((o) => o.status === 'paid').length,
    toShip: queue.filter((o) => o.status === 'packed').length,
    priority: queue.filter((o) => o.priority).length,
    late,
    abandoned: { count: abandoned.count ?? abandoned.data?.length ?? 0, value: (abandoned.data || []).reduce((n, o) => n + o.total, 0) },
    customers: custCount,
    repeatRate: custCount ? Math.round((repeat / custCount) * 100) : 0,
    series: Object.entries(byDay).map(([date, v]) => ({ date, ...v })),
    top,
    lowStock,
    recent,
  });
}));

// ---------- orders ----------
admin.get('/orders', wrap(async (req, res) => {
  if (!db) return res.json({ rows: [], count: 0 });
  const page = Math.max(1, int(req.query.page, 1));
  const size = Math.min(100, Math.max(5, int(req.query.size, 25)));
  const sortable = ['created_at', 'total', 'order_number', 'customer_name', 'status'];
  const sort = sortable.includes(req.query.sort) ? req.query.sort : 'created_at';
  let query = db
    .from('dm_orders')
    .select('id,order_number,customer_name,customer_email,customer_phone,shipping_city,pincode,total,status,payment_status,priority,tags,courier,tracking_number,source,created_at,paid_at,dm_order_items(quantity)', { count: 'exact' });
  query = applyFilters(query, req.query)
    .order(sort, { ascending: req.query.dir === 'asc' })
    .range((page - 1) * size, page * size - 1);
  const { data, count } = await q(query);
  const counts = await statusCounts();
  res.json({
    rows: data.map(({ dm_order_items, ...o }) => ({ ...o, items: dm_order_items.reduce((n, i) => n + i.quantity, 0) })),
    count,
    page,
    size,
    counts,
  });
}));

async function statusCounts() {
  const out = {};
  await Promise.all(
    STATUSES.map(async (s) => {
      const { count } = await db.from('dm_orders').select('id', { count: 'exact', head: true }).eq('status', s);
      out[s] = count || 0;
    })
  );
  return out;
}

const csvCell = (v) => {
  let s = v == null ? '' : Array.isArray(v) ? v.join('; ') : String(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

admin.get('/orders/export.csv', wrap(async (req, res) => {
  requireDb();
  const query = applyFilters(db.from('dm_orders').select('*,dm_order_items(product_id,name,quantity,unit_price)'), req.query)
    .order('created_at', { ascending: false })
    .limit(10000);
  const rows = await q(query);
  const cols = ['order_number', 'created_at', 'status', 'payment_status', 'customer_name', 'customer_email', 'customer_phone',
    'shipping_address', 'shipping_city', 'shipping_state', 'pincode', 'subtotal', 'discount', 'coupon_code', 'shipping_fee',
    'total', 'refunded_amount', 'courier', 'tracking_number', 'razorpay_payment_id', 'source', 'tags'];
  const lines = [[...cols, 'items'].join(',')];
  for (const r of rows) {
    const items = r.dm_order_items.map((i) => `${i.product_id} ${i.name} x${i.quantity} @${i.unit_price}`).join(' | ');
    lines.push([...cols.map((c) => csvCell(r[c])), csvCell(items)].join(','));
  }
  await audit(ACTOR, 'orders.export', 'order', null, { count: rows.length, filters: req.query });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="dye-monkey-orders-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send('﻿' + lines.join('\n'));
}));

// Manual order: Instagram / WhatsApp / in-person sales, including price-on-request pieces.
admin.post('/orders', wrap(async (req, res) => {
  requireDb();
  const b = req.body || {};
  const name = clean(b.customer_name, 100);
  const email = clean(b.customer_email, 120).toLowerCase();
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) throw bad('Customer name and a valid email are needed.');
  if (!Array.isArray(b.items) || !b.items.length) throw bad('Add at least one item.');
  const items = b.items.slice(0, 50).map((i) => {
    const p = productById[i.product_id];
    const quantity = Math.min(10, Math.max(1, int(i.quantity, 1)));
    const unit = int(i.unit_price ?? p?.price, NaN);
    if (!(unit >= 0)) throw bad(`Set a price for ${p?.name || i.name || 'each item'}.`);
    return { product_id: p?.id || 'CUSTOM', name: clean(i.name || p?.name, 120), description: p?.desc || null, image: p?.image || null, unit_price: unit, quantity, line_total: unit * quantity };
  });
  const subtotal = items.reduce((n, i) => n + i.line_total, 0);
  const discount = Math.min(subtotal, Math.max(0, int(b.discount)));
  const shipping_fee = Math.max(0, int(b.shipping_fee));
  const paid = Boolean(b.paid);
  const [cust] = await q(db.from('dm_customers').upsert({ email, name, phone: clean(b.customer_phone, 20), address: clean(b.shipping_address, 300), city: clean(b.shipping_city, 60), state: clean(b.shipping_state, 60), pincode: clean(b.pincode, 10) }, { onConflict: 'email' }).select('id'));
  const [order] = await q(db.from('dm_orders').insert({
    customer_id: cust?.id,
    customer_name: name,
    customer_email: email,
    customer_phone: clean(b.customer_phone, 20),
    shipping_address: clean(b.shipping_address, 300) || '—',
    shipping_city: clean(b.shipping_city, 60),
    shipping_state: clean(b.shipping_state, 60),
    pincode: clean(b.pincode, 10),
    subtotal, discount, shipping_fee,
    total: subtotal - discount + shipping_fee,
    status: paid ? 'paid' : 'pending',
    payment_status: paid ? 'paid' : 'created',
    paid_at: paid ? new Date().toISOString() : null,
    source: ['instagram', 'whatsapp', 'in-person', 'manual'].includes(b.source) ? b.source : 'manual',
    tags: (b.tags || []).map((t) => clean(t, 30)).filter(Boolean),
  }).select('*'));
  await q(db.from('dm_order_items').insert(items.map((i) => ({ ...i, order_id: order.id }))));
  if (paid) {
    // Count down tracked stock like a website sale.
    const inv = await getInventory(true);
    for (const i of items) {
      const row = inv[i.product_id];
      if (row?.stock != null) await q(db.from('dm_inventory').update({ stock: Math.max(0, row.stock - i.quantity) }).eq('product_id', i.product_id));
    }
    clearInventoryCache();
  }
  await event(order.id, 'system', `Manual order created (${order.source})${paid ? ', marked paid' : ''}`, { to_status: order.status });
  await audit(ACTOR, 'order.create', 'order', order.order_number, { total: order.total, source: order.source });
  res.json(order);
}));

admin.get('/orders/:id', wrap(async (req, res) => {
  requireDb();
  const order = await loadOrder(req.params.id);
  const [items, events, refunds, history] = await Promise.all([
    q(db.from('dm_order_items').select('*').eq('order_id', order.id)),
    q(db.from('dm_order_events').select('*').eq('order_id', order.id).order('created_at', { ascending: false })),
    q(db.from('dm_refunds').select('*').eq('order_id', order.id).order('created_at', { ascending: false })),
    q(db.from('dm_orders').select('id,order_number,total,status,created_at').ilike('customer_email', order.customer_email).neq('id', order.id).neq('status', 'pending').order('created_at', { ascending: false }).limit(10)),
  ]);
  res.json({ order, items, events, refunds, history, next: STATUSES.filter((s) => canMove(order.status, s)) });
}));

admin.patch('/orders/:id', wrap(async (req, res) => {
  requireDb();
  let order = await loadOrder(req.params.id);
  const b = req.body || {};
  const patch = {};
  for (const k of ['customer_name', 'customer_phone', 'shipping_address', 'shipping_city', 'shipping_state', 'pincode', 'gift_note']) {
    if (k in b) patch[k] = clean(b[k], 300);
  }
  if ('customer_email' in b) patch.customer_email = clean(b.customer_email, 120).toLowerCase();
  if ('priority' in b) patch.priority = Boolean(b.priority);
  if ('tags' in b) patch.tags = (Array.isArray(b.tags) ? b.tags : []).map((t) => clean(t, 30)).filter(Boolean).slice(0, 12);
  const shippingChanged = 'courier' in b || 'tracking_number' in b;
  if ('courier' in b) patch.courier = clean(b.courier, 40) || null;
  if ('tracking_number' in b) patch.tracking_number = clean(b.tracking_number, 60) || null;
  if (shippingChanged) {
    const courier = patch.courier ?? order.courier;
    const number = patch.tracking_number ?? order.tracking_number;
    patch.tracking_url = clean(b.tracking_url, 300) || trackingUrl(courier, number) || null;
  }
  if (Object.keys(patch).length) {
    [order] = await q(db.from('dm_orders').update(patch).eq('id', order.id).select('*'));
    if (shippingChanged) await event(order.id, 'shipping', `Shipping: ${order.courier || '—'} ${order.tracking_number || ''}`.trim());
    await audit(ACTOR, 'order.update', 'order', order.order_number, patch);
  }
  if (b.status) order = await changeStatus(order, b.status, { notifyCustomer: b.notify !== false, note: clean(b.note, 300) || null });
  res.json(order);
}));

admin.post('/orders/bulk', wrap(async (req, res) => {
  requireDb();
  const ids = (req.body?.ids || []).slice(0, 200);
  const to = req.body?.status;
  if (!STATUSES.includes(to)) throw bad('Pick a status.');
  const done = [];
  const skipped = [];
  for (const id of ids) {
    try {
      const o = await loadOrder(id);
      await changeStatus(o, to, { notifyCustomer: req.body?.notify !== false });
      done.push(o.order_number);
    } catch (e) {
      skipped.push({ id, reason: e.message });
    }
  }
  res.json({ done, skipped });
}));

admin.post('/orders/:id/notes', wrap(async (req, res) => {
  const order = await loadOrder(req.params.id);
  const message = clean(req.body?.message, 2000);
  if (!message) throw bad('Write a note first.');
  await event(order.id, 'note', message);
  res.json({ ok: true });
}));

admin.post('/orders/:id/email', wrap(async (req, res) => {
  const order = await loadOrder(req.params.id);
  const kind = ['paid', 'shipped', 'delivered', 'custom'].includes(req.body?.kind) ? req.body.kind : 'custom';
  const items = kind === 'paid' ? await q(db.from('dm_order_items').select('*').eq('order_id', order.id)) : [];
  const t = template(kind, order, { items, subject: clean(req.body?.subject, 120), message: clean(req.body?.message, 4000) });
  await sendEmail(order.customer_email, t);
  await event(order.id, 'email', `Emailed customer: ${t.subject}`);
  await audit(ACTOR, 'order.email', 'order', order.order_number, { kind });
  res.json({ ok: true });
}));

admin.post('/orders/:id/refund', wrap(async (req, res) => {
  requireDb();
  const order = await loadOrder(req.params.id);
  const remaining = order.total - order.refunded_amount;
  const amount = int(req.body?.amount, remaining);
  if (!['paid', 'partially_refunded'].includes(order.payment_status)) throw bad('Only paid orders can be refunded.');
  if (!(amount > 0 && amount <= remaining)) throw bad(`Refund must be between ₹1 and ₹${remaining}.`);
  const reason = clean(req.body?.reason, 200);
  let refundId = null;
  if (order.razorpay_payment_id && req.body?.method !== 'manual') {
    if (!razorpay) throw bad('Razorpay is not configured.');
    const r = await razorpay.payments.refund(order.razorpay_payment_id, { amount: amount * 100, notes: { order: order.order_number, reason } });
    refundId = r.id;
  }
  await q(db.from('dm_refunds').insert({ order_id: order.id, amount, reason, razorpay_refund_id: refundId, restock: Boolean(req.body?.restock), status: refundId ? 'processed' : 'manual' }));
  const refunded = order.refunded_amount + amount;
  const full = refunded >= order.total;
  const [updated] = await q(db.from('dm_orders').update({
    refunded_amount: refunded,
    payment_status: full ? 'refunded' : 'partially_refunded',
    ...(full ? { status: 'refunded' } : {}),
  }).eq('id', order.id).select('*'));
  if (req.body?.restock) await q(db.rpc('dm_restock_order', { p_order_id: order.id }));
  clearInventoryCache();
  await event(order.id, 'refund', `Refunded ₹${amount}${refundId ? ` via Razorpay (${refundId})` : ' manually'}${reason ? ` · ${reason}` : ''}`,
    full ? { from_status: order.status, to_status: 'refunded' } : {});
  await audit(ACTOR, 'order.refund', 'order', order.order_number, { amount, refundId, restock: Boolean(req.body?.restock) });
  if (req.body?.notify !== false) await notify(updated, 'refunded', { amount });
  res.json(updated);
}));

admin.post('/orders/:id/shiprocket', wrap(async (req, res) => {
  requireDb();
  const order = await loadOrder(req.params.id);
  if (!['paid', 'packed'].includes(order.status)) throw bad('Only paid or packed orders can be shipped.');
  const items = await q(db.from('dm_order_items').select('*').eq('order_id', order.id));
  const settings = await getSettings();
  const s = await createShipment(order, items, settings.shipping);
  const [updated] = await q(db.from('dm_orders').update({
    shiprocket_order_id: s.shiprocketOrderId,
    shiprocket_shipment_id: s.shipmentId,
    courier: s.courier,
    tracking_number: s.awb,
    tracking_url: s.awb ? trackingUrl('Shiprocket', s.awb) : null,
  }).eq('id', order.id).select('*'));
  await event(order.id, 'shipping', `Shiprocket shipment ${s.shipmentId}${s.awb ? `, AWB ${s.awb} (${s.courier})` : ''}${s.labelUrl ? ' · label ready' : ''}`);
  await audit(ACTOR, 'order.shiprocket', 'order', order.order_number, s);
  res.json({ order: updated, labelUrl: s.labelUrl });
}));

// ---------- inventory ----------
admin.get('/inventory', wrap(async (_req, res) => {
  const inv = await getInventory(true);
  let sold = {};
  if (db) {
    const since = new Date(Date.now() - 30 * 86400_000).toISOString();
    const rows = await q(db.from('dm_order_items').select('product_id,quantity,dm_orders!inner(paid_at)').gte('dm_orders.paid_at', since).limit(10000));
    for (const r of rows) sold[r.product_id] = (sold[r.product_id] || 0) + r.quantity;
  }
  res.json({
    categories,
    rows: products.map((p) => {
      const e = effectiveProduct(p, inv);
      return { id: p.id, name: p.name, desc: p.desc, image: p.image, category: p.category, basePrice: p.price, price: e.price, compareAt: e.compareAt, stock: e.stock, low: e.lowStockThreshold, hidden: e.hidden, featured: e.featured, overridden: Boolean(inv[p.id]), sold30: sold[p.id] || 0 };
    }),
  });
}));

function inventoryPatch(b) {
  const out = {};
  const nn = (v) => (v === '' || v == null ? null : Math.max(0, int(v)));
  if ('price' in b) out.price_override = nn(b.price);
  if ('compareAt' in b) out.compare_at_price = nn(b.compareAt);
  if ('stock' in b) out.stock = nn(b.stock);
  if ('low' in b) out.low_stock_threshold = Math.max(0, int(b.low, 2));
  if ('hidden' in b) out.hidden = Boolean(b.hidden);
  if ('featured' in b) out.featured = Boolean(b.featured);
  return out;
}

admin.patch('/inventory/:productId', wrap(async (req, res) => {
  requireDb();
  const p = productById[req.params.productId];
  if (!p) throw bad('Unknown product.', 404);
  const patch = inventoryPatch(req.body || {});
  if (patch.price_override === p.price) patch.price_override = null;
  await q(db.from('dm_inventory').upsert({ product_id: p.id, ...patch }, { onConflict: 'product_id' }));
  clearInventoryCache();
  await audit(ACTOR, 'inventory.update', 'product', p.id, patch);
  res.json({ ok: true });
}));

admin.post('/inventory/bulk', wrap(async (req, res) => {
  requireDb();
  const ids = (req.body?.ids || []).filter((id) => productById[id]).slice(0, 200);
  const patch = inventoryPatch(req.body?.patch || {});
  if (!ids.length || !Object.keys(patch).length) throw bad('Nothing to change.');
  await q(db.from('dm_inventory').upsert(ids.map((id) => ({ product_id: id, ...patch })), { onConflict: 'product_id' }));
  clearInventoryCache();
  await audit(ACTOR, 'inventory.bulk', 'product', null, { ids, patch });
  res.json({ ok: true, count: ids.length });
}));

// ---------- coupons ----------
function couponBody(b, creating) {
  const out = {};
  if (creating) {
    out.code = clean(b.code, 30).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!out.code) throw bad('Give the code a name, like WELCOME10.');
  }
  if ('description' in b) out.description = clean(b.description, 200) || null;
  if ('kind' in b) out.kind = b.kind === 'flat' ? 'flat' : 'percent';
  if ('value' in b) out.value = Math.max(1, int(b.value, 1));
  if (out.kind === 'percent' && out.value > 100) throw bad('A percentage can be at most 100.');
  if ('min_subtotal' in b) out.min_subtotal = Math.max(0, int(b.min_subtotal));
  if ('max_discount' in b) out.max_discount = b.max_discount === '' || b.max_discount == null ? null : Math.max(0, int(b.max_discount));
  if ('usage_limit' in b) out.usage_limit = b.usage_limit === '' || b.usage_limit == null ? null : Math.max(1, int(b.usage_limit));
  if ('free_shipping' in b) out.free_shipping = Boolean(b.free_shipping);
  if ('active' in b) out.active = Boolean(b.active);
  if ('starts_at' in b) out.starts_at = b.starts_at ? new Date(b.starts_at).toISOString() : null;
  if ('ends_at' in b) out.ends_at = b.ends_at ? new Date(b.ends_at).toISOString() : null;
  return out;
}

admin.get('/coupons', wrap(async (_req, res) => {
  if (!db) return res.json([]);
  res.json(await q(db.from('dm_coupons').select('*').order('created_at', { ascending: false })));
}));
admin.post('/coupons', wrap(async (req, res) => {
  requireDb();
  const body = couponBody(req.body || {}, true);
  const [row] = await q(db.from('dm_coupons').insert({ kind: 'percent', value: 10, ...body }).select('*'));
  await audit(ACTOR, 'coupon.create', 'coupon', row.code, body);
  res.json(row);
}));
admin.patch('/coupons/:code', wrap(async (req, res) => {
  requireDb();
  const body = couponBody(req.body || {}, false);
  const [row] = await q(db.from('dm_coupons').update(body).eq('code', req.params.code).select('*'));
  await audit(ACTOR, 'coupon.update', 'coupon', req.params.code, body);
  res.json(row);
}));
admin.delete('/coupons/:code', wrap(async (req, res) => {
  requireDb();
  await q(db.from('dm_coupons').delete().eq('code', req.params.code));
  await audit(ACTOR, 'coupon.delete', 'coupon', req.params.code);
  res.json({ ok: true });
}));

// ---------- customers ----------
admin.get('/customers', wrap(async (req, res) => {
  if (!db) return res.json({ rows: [], count: 0 });
  const page = Math.max(1, int(req.query.page, 1));
  const size = 30;
  const sort = ['lifetime_value', 'orders_count', 'last_order_at', 'created_at', 'name'].includes(req.query.sort) ? req.query.sort : 'last_order_at';
  let query = db.from('dm_customer_stats').select('*', { count: 'exact' });
  const s = clean(req.query.q, 80).replace(/[,()*\\%]/g, ' ').trim();
  if (s) query = query.or(['name', 'email', 'phone', 'city', 'pincode'].map((c) => `${c}.ilike.*${s}*`).join(','));
  if (req.query.segment === 'repeat') query = query.gte('orders_count', 2);
  if (req.query.segment === 'vip') query = query.gte('lifetime_value', 5000);
  if (req.query.segment === 'none') query = query.eq('orders_count', 0);
  const { data, count } = await q(query.order(sort, { ascending: false, nullsFirst: false }).range((page - 1) * size, page * size - 1));
  res.json({ rows: data, count, page, size });
}));
admin.get('/customers/:id', wrap(async (req, res) => {
  requireDb();
  const [c] = await q(db.from('dm_customer_stats').select('*').eq('id', req.params.id).limit(1));
  if (!c) throw bad('Customer not found.', 404);
  const orders = await q(db.from('dm_orders').select('id,order_number,total,status,created_at').eq('customer_id', c.id).order('created_at', { ascending: false }));
  res.json({ customer: c, orders });
}));
admin.patch('/customers/:id', wrap(async (req, res) => {
  requireDb();
  const patch = {};
  if ('notes' in req.body) patch.notes = clean(req.body.notes, 2000);
  if ('tags' in req.body) patch.tags = (req.body.tags || []).map((t) => clean(t, 30)).filter(Boolean).slice(0, 12);
  await q(db.from('dm_customers').update(patch).eq('id', req.params.id));
  await audit(ACTOR, 'customer.update', 'customer', req.params.id, patch);
  res.json({ ok: true });
}));
admin.get('/customers.csv', wrap(async (_req, res) => {
  requireDb();
  const rows = await q(db.from('dm_customer_stats').select('*').order('lifetime_value', { ascending: false }).limit(10000));
  const cols = ['name', 'email', 'phone', 'city', 'state', 'pincode', 'orders_count', 'lifetime_value', 'last_order_at', 'tags', 'marketing_opt_in'];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="dye-monkey-customers.csv"');
  await audit(ACTOR, 'customers.export', 'customer', null, { count: rows.length });
  res.send('﻿' + [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n'));
}));

// ---------- audit log ----------
admin.get('/audit', wrap(async (req, res) => {
  if (!db) return res.json([]);
  const before = req.query.before ? Number(req.query.before) : null;
  let query = db.from('dm_audit_log').select('*').order('id', { ascending: false }).limit(100);
  if (before) query = query.lt('id', before);
  res.json(await q(query));
}));

// ---------- settings ----------
admin.get('/settings', wrap(async (_req, res) => res.json(await getSettings(true))));
admin.put('/settings', wrap(async (req, res) => {
  requireDb();
  const allowed = ['store', 'shipping', 'notifications'];
  const current = await getSettings(true);
  for (const key of allowed) {
    if (!req.body?.[key] || typeof req.body[key] !== 'object') continue;
    const merged = { ...current[key] };
    for (const [k, v] of Object.entries(req.body[key])) {
      if (!(k in current[key])) continue;
      merged[k] = typeof current[key][k] === 'number' ? Number(v) || 0 : typeof current[key][k] === 'boolean' ? Boolean(v) : clean(v, 500);
    }
    await q(db.from('dm_settings').upsert({ key, value: merged }, { onConflict: 'key' }));
  }
  clearSettingsCache();
  await audit(ACTOR, 'settings.update', 'settings', null, req.body);
  res.json(await getSettings(true));
}));

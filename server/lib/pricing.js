// Prices a bag on the server: catalogue + admin overrides (price, stock, hidden),
// coupon and shipping. The browser's numbers are never trusted.
import { productById } from '../../src/data/products.js';
import { db, getInventory, getSettings, q } from './db.js';

export const clean = (v, max = 300) => String(v ?? '').trim().slice(0, max);

export function effectiveProduct(p, inv) {
  const o = inv[p.id];
  const price = o?.price_override ?? p.price;
  return {
    ...p,
    price,
    compareAt: o?.compare_at_price ?? null,
    stock: o?.stock ?? null,
    lowStockThreshold: o?.low_stock_threshold ?? 2,
    hidden: Boolean(o?.hidden),
    featured: Boolean(o?.featured),
  };
}

export function couponDiscount(c, subtotal, now = new Date()) {
  if (!c || !c.active) throw new Error('That code is not valid.');
  if (c.starts_at && new Date(c.starts_at) > now) throw new Error('That code is not active yet.');
  if (c.ends_at && new Date(c.ends_at) < now) throw new Error('That code has expired.');
  if (c.usage_limit != null && c.used_count >= c.usage_limit) throw new Error('That code has been fully used.');
  if (subtotal < (c.min_subtotal || 0)) throw new Error(`That code needs a bag of at least ₹${c.min_subtotal}.`);
  let d = c.kind === 'percent' ? Math.round((subtotal * c.value) / 100) : c.value;
  if (c.max_discount != null) d = Math.min(d, c.max_discount);
  return { discount: Math.min(d, subtotal), freeShipping: Boolean(c.free_shipping) };
}

export async function findCoupon(code) {
  const c = clean(code, 40).toUpperCase();
  if (!c) return null;
  if (!db) throw new Error('Discount codes are not available right now.');
  const rows = await q(db.from('dm_coupons').select('*').eq('code', c).limit(1));
  if (!rows.length) throw new Error('That code is not valid.');
  return rows[0];
}

export async function priceCart(items, couponCode) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Your bag is empty.');
  if (items.length > 50) throw new Error('Too many items.');
  const inv = await getInventory();
  const settings = await getSettings();
  let subtotal = 0;
  const lines = items.map(({ id, qty }) => {
    const base = productById[id];
    const quantity = Math.floor(Number(qty));
    if (!base) throw new Error(`Unknown product ${id}.`);
    const p = effectiveProduct(base, inv);
    if (p.hidden) throw new Error(`${p.name} is no longer available.`);
    if (p.price == null) throw new Error(`${p.name} is price on request.`);
    if (!(quantity >= 1 && quantity <= 10)) throw new Error('Quantity must be between 1 and 10.');
    if (p.stock != null && quantity > p.stock)
      throw new Error(p.stock === 0 ? `${p.name} is sold out.` : `Only ${p.stock} of ${p.name} left.`);
    subtotal += p.price * quantity;
    return { product: p, quantity, lineTotal: p.price * quantity };
  });

  let discount = 0;
  let freeShipping = false;
  let coupon = null;
  if (couponCode) {
    coupon = await findCoupon(couponCode);
    ({ discount, freeShipping } = couponDiscount(coupon, subtotal));
  }
  const ship = settings.shipping;
  const after = subtotal - discount;
  const shipping =
    freeShipping || !ship.flat_fee || (ship.free_above > 0 && after >= ship.free_above) ? 0 : Number(ship.flat_fee) || 0;
  return {
    lines,
    subtotal,
    discount,
    shipping,
    total: after + shipping,
    coupon: coupon ? { code: coupon.code, description: coupon.description } : null,
  };
}

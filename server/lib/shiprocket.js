// Shiprocket (https://www.shiprocket.in) — optional paid courier aggregator.
// Creates the shipment, assigns an AWB (tracking number), books pickup and gets
// the label PDF in one click. Needs SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD
// (an API user made in Shiprocket → Settings → API).
const BASE = 'https://apiv2.shiprocket.in/v1/external';
const EMAIL = process.env.SHIPROCKET_EMAIL;
const PASSWORD = process.env.SHIPROCKET_PASSWORD;

export const shiprocketConfigured = Boolean(EMAIL && PASSWORD);

let token = null;
let tokenAt = 0;

async function call(path, body, method = 'POST') {
  if (!token || Date.now() - tokenAt > 8 * 24 * 3600_000) {
    const r = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.token) throw new Error(d.message || 'Shiprocket sign-in failed.');
    token = d.token;
    tokenAt = Date.now();
  }
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Shiprocket error ${res.status}`);
  return data;
}

export async function createShipment(order, items, shipping) {
  if (!shiprocketConfigured) throw Object.assign(new Error('Shiprocket is not set up.'), { status: 400 });
  if (!order.pincode || !order.shipping_city || !order.shipping_state)
    throw Object.assign(new Error('Add the city, state and pincode to the order first.'), { status: 400 });
  const [first, ...rest] = String(order.customer_name).split(' ');
  const created = await call('/orders/create/adhoc', {
    order_id: order.order_number,
    order_date: new Date(order.paid_at || order.created_at).toISOString().slice(0, 16).replace('T', ' '),
    pickup_location: shipping.pickup_location || 'Primary',
    billing_customer_name: first,
    billing_last_name: rest.join(' ') || '.',
    billing_address: order.shipping_address,
    billing_city: order.shipping_city,
    billing_pincode: order.pincode,
    billing_state: order.shipping_state,
    billing_country: 'India',
    billing_email: order.customer_email,
    billing_phone: String(order.customer_phone || '').replace(/\D/g, '').slice(-10),
    shipping_is_billing: true,
    order_items: items.map((i) => ({ name: i.name, sku: i.product_id, units: i.quantity, selling_price: i.unit_price })),
    payment_method: 'Prepaid',
    sub_total: order.total,
    total_discount: order.discount,
    shipping_charges: order.shipping_fee,
    length: shipping.package_length_cm,
    breadth: shipping.package_breadth_cm,
    height: shipping.package_height_cm,
    weight: shipping.package_weight_kg,
  });
  const shipmentId = created.shipment_id;
  const awb = await call('/courier/assign/awb', { shipment_id: shipmentId });
  const a = awb?.response?.data || {};
  let labelUrl = null;
  try {
    await call('/courier/generate/pickup', { shipment_id: [shipmentId] });
  } catch (e) {
    console.warn('[shiprocket] pickup', e.message);
  }
  try {
    labelUrl = (await call('/courier/generate/label', { shipment_id: [shipmentId] })).label_url || null;
  } catch (e) {
    console.warn('[shiprocket] label', e.message);
  }
  return {
    shiprocketOrderId: String(created.order_id),
    shipmentId: String(shipmentId),
    awb: a.awb_code || null,
    courier: a.courier_name || 'Shiprocket',
    labelUrl,
  };
}

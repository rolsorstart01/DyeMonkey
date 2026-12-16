import { useMemo, useState } from 'react';
import { products } from '../../data/products.js';
import { api, inr } from '../api.js';
import { Field, useRouter, useToast } from '../ui.jsx';

// For sales made on Instagram, WhatsApp or in person, including price-on-request pieces.
export default function NewOrder() {
  const { go } = useRouter();
  const toast = useToast();
  const [c, setC] = useState({ customer_name: '', customer_email: '', customer_phone: '', shipping_address: '', shipping_city: '', shipping_state: '', pincode: '' });
  const [items, setItems] = useState([]);
  const [find, setFind] = useState('');
  const [extra, setExtra] = useState({ discount: 0, shipping_fee: 0, source: 'instagram', paid: true });
  const [busy, setBusy] = useState(false);

  const matches = useMemo(() => {
    const s = find.trim().toLowerCase();
    if (!s) return [];
    return products.filter((p) => `${p.id} ${p.name} ${p.desc}`.toLowerCase().includes(s)).slice(0, 8);
  }, [find]);
  const subtotal = items.reduce((n, i) => n + (Number(i.unit_price) || 0) * i.quantity, 0);
  const total = Math.max(0, subtotal - Number(extra.discount || 0)) + Number(extra.shipping_fee || 0);
  const setItem = (n, patch) => setItems(items.map((i, k) => (k === n ? { ...i, ...patch } : i)));

  async function submit(e) {
    e.preventDefault();
    if (!items.length) return toast('Add at least one item.', 'err');
    setBusy(true);
    try {
      const o = await api('/orders', { method: 'POST', body: { ...c, ...extra, items } });
      toast(`Order ${o.order_number} created`);
      go(`/admin/orders/${o.id}`);
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setBusy(false);
    }
  }
  const setF = (k) => (e) => setC({ ...c, [k]: e.target.value });

  return (
    <form onSubmit={submit}>
      <div className="page-head">
        <div><p className="eyebrow">Orders</p><h1>New order</h1><p className="muted">For sales on Instagram, WhatsApp or in person. Price-on-request pieces can be priced here.</p></div>
        <div className="actions"><button className="btn solid" disabled={busy}>{busy ? 'Saving…' : `Create order · ${inr(total)}`}</button></div>
      </div>
      <div className="detail">
        <div className="col">
          <section className="apanel">
            <h2>Items</h2>
            <div className="picker">
              <input type="search" placeholder="Search products by name or DM-number" value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search products" />
              {matches.length > 0 && (
                <ul>
                  {matches.map((p) => (
                    <li key={p.id}><button type="button" onClick={() => { setItems([...items, { product_id: p.id, name: p.name, image: p.image, unit_price: p.price ?? '', quantity: 1 }]); setFind(''); }}>
                      <img src={p.image} alt="" /> {p.name} <small>{p.id} · {p.price != null ? inr(p.price) : 'price on request'}</small>
                    </button></li>
                  ))}
                </ul>
              )}
              <button type="button" className="link" onClick={() => setItems([...items, { product_id: 'CUSTOM', name: '', unit_price: '', quantity: 1 }])}>+ Add a custom item</button>
            </div>
            <ul className="items edit">
              {items.map((i, n) => (
                <li key={n}>
                  {i.image ? <img src={i.image} alt="" /> : <span className="ph" />}
                  {i.product_id === 'CUSTOM' ? <input required placeholder="Item name" value={i.name} onChange={(e) => setItem(n, { name: e.target.value })} /> : <span>{i.name}<small>{i.product_id}</small></span>}
                  <input type="number" min="0" required placeholder="₹ price" value={i.unit_price} onChange={(e) => setItem(n, { unit_price: e.target.value })} aria-label="Price" />
                  <input type="number" min="1" max="10" value={i.quantity} onChange={(e) => setItem(n, { quantity: Number(e.target.value) })} aria-label="Quantity" />
                  <button type="button" className="link" onClick={() => setItems(items.filter((_, k) => k !== n))}>Remove</button>
                </li>
              ))}
            </ul>
            <div className="grid3">
              <Field label="Discount (₹)"><input type="number" min="0" value={extra.discount} onChange={(e) => setExtra({ ...extra, discount: e.target.value })} /></Field>
              <Field label="Shipping (₹)"><input type="number" min="0" value={extra.shipping_fee} onChange={(e) => setExtra({ ...extra, shipping_fee: e.target.value })} /></Field>
              <Field label="Sold via">
                <select value={extra.source} onChange={(e) => setExtra({ ...extra, source: e.target.value })}>
                  <option value="instagram">Instagram</option><option value="whatsapp">WhatsApp</option><option value="in-person">In person</option><option value="manual">Other</option>
                </select>
              </Field>
            </div>
            <label className="check"><input type="checkbox" checked={extra.paid} onChange={(e) => setExtra({ ...extra, paid: e.target.checked })} /> Already paid (UPI, bank transfer, cash)</label>
            <p className="total-line">Total <strong>{inr(total)}</strong></p>
          </section>
        </div>
        <div className="col side-col">
          <section className="apanel form">
            <h2>Customer</h2>
            <Field label="Name"><input required value={c.customer_name} onChange={setF('customer_name')} /></Field>
            <Field label="Email"><input required type="email" value={c.customer_email} onChange={setF('customer_email')} /></Field>
            <Field label="Phone"><input value={c.customer_phone} onChange={setF('customer_phone')} /></Field>
            <Field label="Address"><textarea rows="3" value={c.shipping_address} onChange={setF('shipping_address')} /></Field>
            <div className="grid2">
              <Field label="City"><input value={c.shipping_city} onChange={setF('shipping_city')} /></Field>
              <Field label="Pincode"><input value={c.pincode} onChange={setF('pincode')} /></Field>
            </div>
            <Field label="State"><input value={c.shipping_state} onChange={setF('shipping_state')} /></Field>
          </section>
        </div>
      </div>
    </form>
  );
}

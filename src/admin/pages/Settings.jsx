import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Field, Premium, useLoad, useToast } from '../ui.jsx';

// What's included, and what needs a paid outside service.
const FEATURES = [
  ['Orders saved to Supabase, search, filters, CSV export', 'free', 'supabase'],
  ['Fulfilment workflow: paid → packed → shipped → delivered, bulk actions', 'free', 'supabase'],
  ['Invoices, packing slips and 4×6 shipping labels (print or PDF)', 'free'],
  ['Courier + tracking numbers with tracking links for 7 Indian couriers', 'free'],
  ['Customer order-tracking page (/track)', 'free', 'supabase'],
  ['Inventory: stock counts, low-stock alerts, price changes, hide/feature', 'free', 'supabase'],
  ['Discount codes with limits, dates, minimums and free shipping', 'free', 'supabase'],
  ['Manual orders for Instagram / WhatsApp sales', 'free', 'supabase'],
  ['Customers, lifetime value, tags and private notes', 'free', 'supabase'],
  ['Dashboard: revenue chart, best sellers, abandoned checkouts', 'free', 'supabase'],
  ['Activity log of every admin action', 'free', 'supabase'],
  ['WhatsApp click-to-chat with customers', 'free'],
  ['One-click refunds back to the customer', 'premium', 'razorpay', 'Razorpay keeps its fee on refunded payments'],
  ['Payment webhook: saves orders even if the customer closes the tab', 'premium', 'razorpayWebhook', 'Included with Razorpay; needs RAZORPAY_WEBHOOK_SECRET'],
  ['Automatic emails: confirmation, shipped, delivered, refund', 'premium', 'email', 'Resend: free up to 3,000 emails a month, then paid'],
  ['Shiprocket: book courier, AWB and label in one click', 'premium', 'shiprocket', 'Shiprocket charges per shipment'],
];

export default function Settings() {
  const toast = useToast();
  const { data } = useLoad(() => api('/settings'), []);
  const integ = useLoad(() => api('/integrations'), []).data;
  const [f, setF] = useState(null);
  useEffect(() => { if (data) setF(data); }, [data]);
  if (!f) return <p className="muted">Loading…</p>;
  const set = (group, k) => (e) => setF({ ...f, [group]: { ...f[group], [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? Number(e.target.value) : e.target.value } });

  async function save(e) {
    e.preventDefault();
    try { setF(await api('/settings', { method: 'PUT', body: f })); toast('Settings saved'); } catch (err) { toast(err.message, 'err'); }
  }

  return (
    <form onSubmit={save}>
      <div className="page-head">
        <div><p className="eyebrow">Store</p><h1>Settings</h1></div>
        <div className="actions"><button className="btn solid">Save settings</button></div>
      </div>
      <div className="detail">
        <div className="col">
          <section className="apanel form">
            <h2>Business details</h2>
            <p className="muted small">Printed on invoices and shipping labels.</p>
            <div className="grid2">
              <Field label="Business name"><input value={f.store.business_name} onChange={set('store', 'business_name')} /></Field>
              <Field label="GSTIN" hint="Leave blank if not registered"><input value={f.store.gstin} onChange={set('store', 'gstin')} /></Field>
              <Field label="Email"><input value={f.store.email} onChange={set('store', 'email')} /></Field>
              <Field label="Phone"><input value={f.store.phone} onChange={set('store', 'phone')} /></Field>
            </div>
            <Field label="Return / pickup address"><textarea rows="3" value={f.store.address} onChange={set('store', 'address')} /></Field>
            <div className="grid2">
              <Field label="Invoice number prefix"><input value={f.store.invoice_prefix} onChange={set('store', 'invoice_prefix')} /></Field>
              <Field label="Invoice thank-you line"><input value={f.store.invoice_footer} onChange={set('store', 'invoice_footer')} /></Field>
            </div>
          </section>
          <section className="apanel form">
            <h2>Shipping charges</h2>
            <div className="grid2">
              <Field label="Flat shipping fee (₹)" hint="0 = always free"><input type="number" min="0" value={f.shipping.flat_fee} onChange={set('shipping', 'flat_fee')} /></Field>
              <Field label="Free shipping above (₹)" hint="0 = no threshold"><input type="number" min="0" value={f.shipping.free_above} onChange={set('shipping', 'free_above')} /></Field>
            </div>
            <h3 className="mini">Parcel defaults (for Shiprocket and labels)</h3>
            <div className="grid4">
              <Field label="Weight kg"><input type="number" step="0.1" min="0" value={f.shipping.package_weight_kg} onChange={set('shipping', 'package_weight_kg')} /></Field>
              <Field label="Length cm"><input type="number" min="0" value={f.shipping.package_length_cm} onChange={set('shipping', 'package_length_cm')} /></Field>
              <Field label="Breadth cm"><input type="number" min="0" value={f.shipping.package_breadth_cm} onChange={set('shipping', 'package_breadth_cm')} /></Field>
              <Field label="Height cm"><input type="number" min="0" value={f.shipping.package_height_cm} onChange={set('shipping', 'package_height_cm')} /></Field>
            </div>
            <Field label="Shiprocket pickup location name" hint="As named in Shiprocket → Settings → Pickup addresses"><input value={f.shipping.pickup_location} onChange={set('shipping', 'pickup_location')} /></Field>
          </section>
          <section className="apanel form">
            <h2>Customer emails <Premium title="Needs a Resend account" /></h2>
            {!integ?.email && <p className="muted small">Not set up yet: add RESEND_API_KEY and EMAIL_FROM to .env. These switches take effect once it is.</p>}
            <label className="check"><input type="checkbox" checked={f.notifications.email_on_paid} onChange={set('notifications', 'email_on_paid')} /> Order confirmation when payment arrives</label>
            <label className="check"><input type="checkbox" checked={f.notifications.email_on_shipped} onChange={set('notifications', 'email_on_shipped')} /> "On its way" with tracking when marked shipped</label>
            <label className="check"><input type="checkbox" checked={f.notifications.email_on_delivered} onChange={set('notifications', 'email_on_delivered')} /> "Delivered" note</label>
          </section>
        </div>
        <div className="col side-col">
          <section className="apanel">
            <h2>Connections</h2>
            <ul className="status-list">
              {[['supabase', 'Supabase database'], ['razorpay', 'Razorpay payments'], ['razorpayWebhook', 'Razorpay webhook'], ['email', 'Resend email'], ['shiprocket', 'Shiprocket']].map(([k, l]) => (
                <li key={k}><span className={`dot ${integ?.[k] ? 'on' : ''}`} />{l}<small>{integ?.[k] ? 'Connected' : 'Not set up'}</small></li>
              ))}
            </ul>
            <p className="muted small">Keys live in the server's <code>.env</code> file, never in the browser. See the README for each one.</p>
          </section>
          <section className="apanel">
            <h2>Features</h2>
            <ul className="features">
              {FEATURES.map(([label, tier, needs, note]) => (
                <li key={label}>
                  <span className={`dot ${!needs || integ?.[needs] ? 'on' : ''}`} />
                  <span>{label}{note && <small>{note}</small>}</span>
                  {tier === 'premium' ? <Premium title={note} /> : <span className="free">Included</span>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </form>
  );
}

import { useEffect, useState } from 'react';
import { COURIERS, STATUS_LABEL } from '../../shared/fulfilment.js';
import { api, inr, date } from '../api.js';
import { printDocs } from '../print.js';
import { Field, Link, Modal, Pill, PayPill, Premium, useLoad, useToast } from '../ui.jsx';

const ACTION_LABEL = { paid: 'Mark paid', packed: 'Mark packed', shipped: 'Mark shipped', delivered: 'Mark delivered', cancelled: 'Cancel order', returned: 'Mark returned' };

function waLink(o, text) {
  let n = String(o.customer_phone || '').replace(/\D/g, '');
  if (n.length === 10) n = '91' + n;
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
}

export default function OrderDetail({ id }) {
  const toast = useToast();
  const { data, error, reload } = useLoad(() => api(`/orders/${id}`), [id]);
  const integrations = useLoad(() => api('/integrations'), []).data;
  const [modal, setModal] = useState(null);
  const [notify, setNotify] = useState(true);
  const [ship, setShip] = useState({ courier: '', tracking_number: '' });
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) setShip({ courier: data.order.courier || '', tracking_number: data.order.tracking_number || '' });
  }, [data]);

  if (error) return <p className="err">{error} <Link to="/admin/orders">Back to orders</Link></p>;
  if (!data) return <p className="muted">Loading…</p>;
  const { order: o, items, events, refunds, history, next } = data;

  const run = async (fn, ok) => {
    setBusy(true);
    try { await fn(); if (ok) toast(ok); await reload(); } catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };
  const patch = (body, ok) => run(() => api(`/orders/${o.id}`, { method: 'PATCH', body }), ok);
  const move = (status) => {
    if (status === 'cancelled' && !confirm(`Cancel ${o.order_number}? Stock goes back on the shelf. Refund the payment separately.`)) return;
    if (status === 'shipped' && !o.tracking_number && !ship.tracking_number && !confirm('No tracking number yet. Mark shipped anyway?')) return;
    const body = { status, notify };
    if (status === 'shipped' && (ship.courier !== (o.courier || '') || ship.tracking_number !== (o.tracking_number || ''))) Object.assign(body, ship);
    patch(body, `Marked ${STATUS_LABEL[status].toLowerCase()}`);
  };
  const print = async (kind) => printDocs(kind, [{ order: o, items }], await api('/settings'));
  const wa = waLink(o, `Hi ${o.customer_name.split(' ')[0]}, this is Dye Monkey about your order ${o.order_number}. ${o.tracking_url ? `It's on its way: ${o.tracking_url}` : ''}`);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow"><Link to="/admin/orders">Orders</Link> / {o.source}</p>
          <h1>
            {o.order_number}{' '}
            <button className={`star ${o.priority ? 'on' : ''}`} onClick={() => patch({ priority: !o.priority })} aria-label="Toggle priority" title="Priority">★</button>
          </h1>
          <p className="muted">{date(o.created_at, true)} · <Pill status={o.status} /> <PayPill status={o.payment_status} /></p>
        </div>
        <div className="actions wrapx">
          <button className="btn" onClick={() => print('invoice')}>Invoice</button>
          <button className="btn" onClick={() => print('slip')}>Packing slip</button>
          <button className="btn" onClick={() => print('label')}>Label</button>
        </div>
      </div>

      {next.length > 0 && (
        <div className="workflow">
          {next.map((s) => (
            <button key={s} className={`btn ${s === 'cancelled' || s === 'returned' ? 'ghost' : 'solid'}`} disabled={busy} onClick={() => move(s)}>{ACTION_LABEL[s] || s}</button>
          ))}
          <label className="check"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Email the customer {!integrations?.email && <span className="muted">(email not set up)</span>}</label>
        </div>
      )}

      <div className="detail">
        <div className="col">
          <section className="apanel">
            <h2>Items</h2>
            <ul className="items">
              {items.map((i) => (
                <li key={i.id}>
                  {i.image ? <img src={i.image} alt="" /> : <span className="ph" />}
                  <span>{i.name}<small>{i.product_id} · {i.description}</small></span>
                  <span className="muted">{inr(i.unit_price)} × {i.quantity}</span>
                  <strong>{inr(i.line_total)}</strong>
                </li>
              ))}
            </ul>
            <dl className="sums">
              <div><dt>Subtotal</dt><dd>{inr(o.subtotal)}</dd></div>
              {o.discount > 0 && <div><dt>Discount {o.coupon_code && <code>{o.coupon_code}</code>}</dt><dd>− {inr(o.discount)}</dd></div>}
              <div><dt>Shipping</dt><dd>{o.shipping_fee ? inr(o.shipping_fee) : 'Free'}</dd></div>
              <div className="t"><dt>Total</dt><dd>{inr(o.total)}</dd></div>
              {o.refunded_amount > 0 && <div className="neg"><dt>Refunded</dt><dd>− {inr(o.refunded_amount)}</dd></div>}
            </dl>
            {o.razorpay_payment_id && <p className="muted small">Razorpay payment <code>{o.razorpay_payment_id}</code> · order <code>{o.razorpay_order_id}</code></p>}
            {['paid', 'partially_refunded'].includes(o.payment_status) && (
              <button className="btn ghost" onClick={() => setModal('refund')}>Refund…</button>
            )}
          </section>

          <section className="apanel">
            <h2>Shipping</h2>
            <div className="grid2">
              <Field label="Courier">
                <select value={ship.courier} onChange={(e) => setShip({ ...ship, courier: e.target.value })}>
                  <option value="">Choose…</option>
                  {Object.keys(COURIERS).map((c) => <option key={c}>{c}</option>)}
                  {ship.courier && !(ship.courier in COURIERS) && <option>{ship.courier}</option>}
                </select>
              </Field>
              <Field label="Tracking / AWB number">
                <input value={ship.tracking_number} onChange={(e) => setShip({ ...ship, tracking_number: e.target.value })} />
              </Field>
            </div>
            <div className="row-actions">
              <button className="btn" disabled={busy} onClick={() => patch(ship, 'Shipping details saved')}>Save shipping</button>
              {o.tracking_url && <a className="link" href={o.tracking_url} target="_blank" rel="noopener">Open tracking ↗</a>}
            </div>
            {['paid', 'packed'].includes(o.status) && (
              <div className="premium-box">
                <div><strong>Ship with Shiprocket</strong> <Premium title="Shiprocket charges per shipment" /><p className="muted small">Books the courier, gets the AWB and label in one click.</p></div>
                <button className="btn" disabled={busy || !integrations?.shiprocket} title={integrations?.shiprocket ? '' : 'Add SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD to .env'}
                  onClick={() => run(async () => { const r = await api(`/orders/${o.id}/shiprocket`, { method: 'POST' }); if (r.labelUrl) window.open(r.labelUrl, '_blank'); }, 'Shipment created')}>
                  {integrations?.shiprocket ? 'Create shipment' : 'Not set up'}
                </button>
              </div>
            )}
          </section>

          <section className="apanel">
            <h2>Timeline & notes</h2>
            <form className="note-form" onSubmit={(e) => { e.preventDefault(); run(() => api(`/orders/${o.id}/notes`, { method: 'POST', body: { message: note } }), 'Note added').then(() => setNote('')); }}>
              <textarea rows="2" placeholder="Add an internal note (customers never see these)" value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="btn" disabled={!note.trim()}>Add note</button>
            </form>
            <ol className="timeline">
              {events.map((e) => (
                <li key={e.id} className={`k-${e.kind}`}>
                  <span className="when">{date(e.created_at, true)}</span>
                  <span>
                    {e.kind === 'status' && <>Status <Pill status={e.from_status} /> → <Pill status={e.to_status} /> </>}
                    {e.message}
                    <small> · {e.actor}</small>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="col side-col">
          <section className="apanel">
            <div className="apanel-head"><h2>Customer</h2><button className="link" onClick={() => setModal('edit')}>Edit</button></div>
            <p className="strong">{o.customer_name}</p>
            <p><a href={`mailto:${o.customer_email}`}>{o.customer_email}</a></p>
            <p>{o.customer_phone}</p>
            <h3 className="mini">Ship to</h3>
            <p className="pre">{o.shipping_address}{'\n'}{[o.shipping_city, o.shipping_state, o.pincode].filter(Boolean).join(', ')}</p>
            {o.gift_note && <><h3 className="mini">Gift note</h3><p className="serif">“{o.gift_note}”</p></>}
            <div className="row-actions">
              <button className="btn" onClick={() => setModal('email')}>Email</button>
              {wa && <a className="btn" href={wa} target="_blank" rel="noopener">WhatsApp</a>}
              {o.customer_id && <Link className="link" to={`/admin/customers/${o.customer_id}`}>Profile →</Link>}
            </div>
          </section>

          <section className="apanel">
            <h2>Tags</h2>
            <Tags tags={o.tags} onChange={(tags) => patch({ tags })} />
          </section>

          {refunds.length > 0 && (
            <section className="apanel">
              <h2>Refunds</h2>
              <ul className="plain">
                {refunds.map((r) => <li key={r.id}>{inr(r.amount)} · {date(r.created_at)} · {r.razorpay_refund_id || r.status}{r.reason && <small>{r.reason}</small>}</li>)}
              </ul>
            </section>
          )}

          <section className="apanel">
            <h2>Other orders</h2>
            {history.length ? (
              <ul className="plain">
                {history.map((h) => <li key={h.id}><Link to={`/admin/orders/${h.id}`}>{h.order_number}</Link> · {inr(h.total)} · <Pill status={h.status} /></li>)}
              </ul>
            ) : <p className="muted">First order from this customer.</p>}
          </section>
        </div>
      </div>

      {modal === 'refund' && <RefundModal o={o} onClose={() => setModal(null)} done={() => { setModal(null); reload(); }} />}
      {modal === 'email' && <EmailModal o={o} configured={integrations?.email} onClose={() => setModal(null)} done={() => { setModal(null); reload(); }} />}
      {modal === 'edit' && <EditCustomer o={o} onClose={() => setModal(null)} save={(b) => { setModal(null); patch(b, 'Customer details saved'); }} />}
    </>
  );
}

function Tags({ tags, onChange }) {
  const [v, setV] = useState('');
  return (
    <div className="tags">
      {tags.map((t) => <span key={t} className="tag">{t}<button onClick={() => onChange(tags.filter((x) => x !== t))} aria-label={`Remove ${t}`}>×</button></span>)}
      <form onSubmit={(e) => { e.preventDefault(); if (v.trim()) onChange([...new Set([...tags, v.trim()])]); setV(''); }}>
        <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Add tag, e.g. gift-wrap" aria-label="Add tag" />
      </form>
    </div>
  );
}

function RefundModal({ o, onClose, done }) {
  const toast = useToast();
  const remaining = o.total - o.refunded_amount;
  const [f, setF] = useState({ amount: remaining, reason: '', restock: false, notify: true, method: o.razorpay_payment_id ? 'razorpay' : 'manual' });
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (!confirm(`Refund ${inr(f.amount)} to ${o.customer_name}? This cannot be undone.`)) return;
    setBusy(true);
    try { await api(`/orders/${o.id}/refund`, { method: 'POST', body: f }); toast('Refund recorded'); done(); }
    catch (err) { toast(err.message, 'err'); } finally { setBusy(false); }
  }
  return (
    <Modal title={`Refund ${o.order_number}`} onClose={onClose}>
      <form onSubmit={submit} className="form">
        <Field label={`Amount (up to ${inr(remaining)})`}><input type="number" min="1" max={remaining} required value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></Field>
        <Field label="Reason"><input value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} placeholder="e.g. damaged in transit" /></Field>
        {o.razorpay_payment_id && (
          <Field label="How">
            <select value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}>
              <option value="razorpay">Refund through Razorpay (money goes back automatically)</option>
              <option value="manual">I refunded outside Razorpay (just record it)</option>
            </select>
          </Field>
        )}
        <label className="check"><input type="checkbox" checked={f.restock} onChange={(e) => setF({ ...f, restock: e.target.checked })} /> Put the items back in stock</label>
        <label className="check"><input type="checkbox" checked={f.notify} onChange={(e) => setF({ ...f, notify: e.target.checked })} /> Email the customer</label>
        <button className="btn solid" disabled={busy}>{busy ? 'Refunding…' : `Refund ${inr(f.amount)}`}</button>
      </form>
    </Modal>
  );
}

function EmailModal({ o, configured, onClose, done }) {
  const toast = useToast();
  const [f, setF] = useState({ kind: 'custom', subject: `About your order ${o.order_number}`, message: '' });
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try { await api(`/orders/${o.id}/email`, { method: 'POST', body: f }); toast('Email sent'); done(); }
    catch (err) { toast(err.message, 'err'); } finally { setBusy(false); }
  }
  if (!configured)
    return (
      <Modal title="Email the customer" onClose={onClose}>
        <p>Automatic emails need a Resend account <Premium title="Free up to 3,000 emails a month, paid above that" />. Add <code>RESEND_API_KEY</code> and <code>EMAIL_FROM</code> to <code>.env</code>.</p>
        <p>For now you can write from your own mail app:</p>
        <a className="btn solid" href={`mailto:${o.customer_email}?subject=${encodeURIComponent(`Your Dye Monkey order ${o.order_number}`)}`}>Open mail app</a>
      </Modal>
    );
  return (
    <Modal title={`Email ${o.customer_name}`} onClose={onClose}>
      <form onSubmit={submit} className="form">
        <Field label="Template">
          <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
            <option value="custom">Write my own</option>
            <option value="paid">Order confirmation</option>
            <option value="shipped">Shipped, with tracking</option>
            <option value="delivered">Delivered</option>
          </select>
        </Field>
        {f.kind === 'custom' && (
          <>
            <Field label="Subject"><input required value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></Field>
            <Field label="Message"><textarea required rows="6" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></Field>
          </>
        )}
        <button className="btn solid" disabled={busy}>{busy ? 'Sending…' : 'Send email'}</button>
      </form>
    </Modal>
  );
}

function EditCustomer({ o, onClose, save }) {
  const keys = [['customer_name', 'Name'], ['customer_email', 'Email'], ['customer_phone', 'Phone'], ['shipping_address', 'Address'], ['shipping_city', 'City'], ['shipping_state', 'State'], ['pincode', 'Pincode'], ['gift_note', 'Gift note']];
  const [f, setF] = useState(Object.fromEntries(keys.map(([k]) => [k, o[k] || ''])));
  return (
    <Modal title="Edit customer & address" onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); save(f); }}>
        {keys.map(([k, label]) => (
          <Field key={k} label={label}>
            {k === 'shipping_address' ? <textarea rows="3" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /> : <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}
          </Field>
        ))}
        <button className="btn solid">Save</button>
      </form>
    </Modal>
  );
}

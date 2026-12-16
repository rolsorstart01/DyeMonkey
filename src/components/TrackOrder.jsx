import { useEffect, useState } from 'react';
import { formatINR } from '../cart.jsx';

const STEPS = [
  ['paid_at', 'Order placed'],
  ['packed_at', 'Packed by hand'],
  ['shipped_at', 'Shipped'],
  ['delivered_at', 'Delivered'],
];
const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function TrackOrder() {
  const params = new URLSearchParams(window.location.search);
  const [order, setOrder] = useState(params.get('order') || '');
  const [email, setEmail] = useState(params.get('email') || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function look(e) {
    e?.preventDefault();
    setError('');
    setBusy(true);
    try {
      const r = await fetch(`/api/track?order=${encodeURIComponent(order)}&email=${encodeURIComponent(email)}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not find that order.');
      setResult(d);
    } catch (err) {
      setResult(null);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (order && email) look();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopped = result && ['cancelled', 'refunded', 'returned'].includes(result.status);

  return (
    <section id="track" className="track">
      <div className="wrap narrow">
        <div className="sec-head">
          <span className="eyebrow">Your Order</span>
          <h2>Track an Order</h2>
          <hr className="dye-line" />
          <p className="lede">Enter the order number from your confirmation email.</p>
        </div>
        <form className="track-form checkout" onSubmit={look}>
          <label>Order number<input required value={order} onChange={(e) => setOrder(e.target.value.toUpperCase())} placeholder="DM-1001" /></label>
          <label>Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <button className="btn btn-solid" disabled={busy}>{busy ? 'Looking…' : 'Track'}</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        {result && (
          <div className="track-result">
            <h3>Order {result.order_number}</h3>
            <p className="lede">Hi {result.customer_name}. {stopped ? `This order was ${result.status}.` : result.status === 'pending' ? 'We have not received payment for this order yet.' : 'Here is where your order is.'}</p>
            {!stopped && result.status !== 'pending' && (
              <ol className="track-steps">
                {STEPS.map(([k, label]) => (
                  <li key={k} className={result[k] ? 'on' : ''}>
                    <span className="dot" />
                    <strong>{label}</strong>
                    <span>{result[k] ? fmt(result[k]) : '—'}</span>
                  </li>
                ))}
              </ol>
            )}
            {result.tracking_number && (
              <p className="track-ship">
                {result.courier} · {result.tracking_number}{' '}
                {result.tracking_url && <a href={result.tracking_url} target="_blank" rel="noopener">Track parcel ↗</a>}
              </p>
            )}
            <ul className="track-items">
              {result.dm_order_items.map((i, n) => (
                <li key={n}>{i.image && <img src={i.image} alt="" />}<span>{i.name} × {i.quantity}</span><span>{formatINR(i.line_total)}</span></li>
              ))}
            </ul>
            <p className="track-total">Total {formatINR(result.total)}</p>
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { formatINR, useCart } from '../cart.jsx';
import { payWithRazorpay } from '../razorpay.js';

const EMPTY = { name: '', email: '', phone: '', address: '' };

export default function BagDrawer() {
  const { open, setOpen, lines, items, total, setQty, remove, clear } = useCart();
  const [step, setStep] = useState('bag'); // bag | details | done
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = open ? 'hidden' : '';
    return () => document.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const close = () => {
    setOpen(false);
    if (step === 'done') setStep('bag');
    setError('');
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function pay(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await payWithRazorpay({ items, customer: form });
      setReceipt({ ...result, total });
      clear();
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={close} aria-hidden="true" />
      <aside className={`drawer ${open ? 'show' : ''}`} aria-label="Your bag" aria-hidden={!open}>
        <div className="drawer-head">
          <span className="eyebrow">{step === 'details' ? 'Checkout' : step === 'done' ? 'Thank you' : 'Your Bag'}</span>
          <button className="drawer-x" onClick={close} aria-label="Close bag">×</button>
        </div>

        {step === 'done' && receipt && (
          <div className="drawer-body done">
            <h2>Payment received</h2>
            <hr className="dye-line" />
            <p className="lede">Thank you for choosing hand-dyed. We'll be in touch about delivery.</p>
            <p className="receipt">Amount {formatINR(receipt.total)}<br />Payment ID {receipt.paymentId}</p>
            <button className="btn btn-solid" onClick={close}>Keep browsing</button>
          </div>
        )}

        {step !== 'done' && lines.length === 0 && (
          <div className="drawer-body empty">
            <p className="lede">Your bag is empty.</p>
            <a className="btn" href="#collection" onClick={close}>Explore the Collection</a>
          </div>
        )}

        {step === 'bag' && lines.length > 0 && (
          <>
            <ul className="drawer-body lines">
              {lines.map((l) => (
                <li key={l.id} className="line">
                  <img src={l.image} alt="" />
                  <div className="line-info">
                    <h3>{l.name}</h3>
                    <p>{l.desc}</p>
                    <div className="qty">
                      <button onClick={() => setQty(l.id, l.qty - 1)} aria-label={`One less ${l.name}`}>−</button>
                      <span aria-live="polite">{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} aria-label={`One more ${l.name}`} disabled={l.qty >= 10}>+</button>
                      <button className="link" onClick={() => remove(l.id)}>Remove</button>
                    </div>
                  </div>
                  <span className="line-price">{formatINR(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <div className="total"><span>Total</span><strong>{formatINR(total)}</strong></div>
              <button className="btn btn-solid wide" onClick={() => setStep('details')}>Checkout</button>
            </div>
          </>
        )}

        {step === 'details' && lines.length > 0 && (
          <form className="drawer-body checkout" onSubmit={pay}>
            <label>Full name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
            <label>Email<input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
            <label>Phone<input required type="tel" pattern="[0-9+ \-]{10,15}" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
            <label>Delivery address<textarea required rows="3" value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="drawer-foot">
              <div className="total"><span>To pay</span><strong>{formatINR(total)}</strong></div>
              <button className="btn btn-solid wide" disabled={busy}>{busy ? 'Opening Razorpay…' : `Pay ${formatINR(total)}`}</button>
              <button type="button" className="link back" onClick={() => setStep('bag')}>Back to bag</button>
              <p className="secure">Secure payment by Razorpay · UPI, cards, netbanking & wallets</p>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}

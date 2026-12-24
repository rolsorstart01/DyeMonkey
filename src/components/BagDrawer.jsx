import { useEffect, useState } from 'react';
import { formatINR, useCart } from '../cart.jsx';
import { payWithRazorpay, post } from '../razorpay.js';

const EMPTY = { name: '', email: '', phone: '', address: '', city: '', state: '', pincode: '', note: '' };

export default function BagDrawer() {
  const { open, setOpen, lines, items, total, setQty, remove, clear, cap } = useCart();
  const [step, setStep] = useState('bag'); // bag | details | done
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [code, setCode] = useState('');
  const [quote, setQuote] = useState(null);
  const [codeMsg, setCodeMsg] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = open ? 'hidden' : '';
    return () => document.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  // Ask the server for the real price (discounts, shipping) when checking out.
  const itemsKey = JSON.stringify(items);
  useEffect(() => {
    if (step !== 'details' || !items.length) return;
    let alive = true;
    post('/api/quote', { items, coupon: quote?.coupon?.code })
      .then((q) => alive && setQuote(q))
      .catch(() => alive && setQuote(null));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, itemsKey]);

  async function applyCode(e) {
    e.preventDefault();
    setCodeMsg('');
    try {
      const q = await post('/api/quote', { items, coupon: code });
      setQuote(q);
      setCodeMsg(q.coupon ? `${q.coupon.code} applied` : '');
    } catch (err) {
      setCodeMsg(err.message);
    }
  }
  function removeCode() {
    setCode('');
    setCodeMsg('');
    post('/api/quote', { items }).then(setQuote).catch(() => setQuote(null));
  }

  const close = () => {
    setOpen(false);
    if (step === 'done') setStep('bag');
    setError('');
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toPay = quote?.total ?? total;

  async function pay(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await payWithRazorpay({ items, customer: form, coupon: quote?.coupon?.code });
      setReceipt({ ...result, email: form.email });
      clear();
      setQuote(null);
      setCode('');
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
            <p className="lede">Thank you for choosing hand-dyed. We'll email you when your order ships.</p>
            <p className="receipt">
              {receipt.orderNumber && <>Order {receipt.orderNumber}<br /></>}
              Amount {formatINR(receipt.total)}<br />Payment ID {receipt.paymentId}
            </p>
            {receipt.orderNumber && (
              <a className="btn" href={`/track?order=${encodeURIComponent(receipt.orderNumber)}&email=${encodeURIComponent(receipt.email)}`}>Track your order</a>
            )}
            <button className="btn btn-solid" onClick={close}>Keep browsing</button>
          </div>
        )}

        {step !== 'done' && lines.length === 0 && (
          <div className="drawer-body empty">
            <p className="lede">Your bag is empty.</p>
            <a className="btn" href="/#collection" onClick={close}>Explore the Collection</a>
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
                      <button onClick={() => setQty(l.id, l.qty + 1)} aria-label={`One more ${l.name}`} disabled={l.qty >= cap(l.id)}>+</button>
                      <button className="link" onClick={() => remove(l.id)}>Remove</button>
                    </div>
                  </div>
                  <span className="line-price">{formatINR(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <div className="total"><span>Subtotal</span><strong>{formatINR(total)}</strong></div>
              <button className="btn btn-solid wide" onClick={() => setStep('details')}>Checkout</button>
            </div>
          </>
        )}

        {step === 'details' && lines.length > 0 && (
          <form className="drawer-body checkout" onSubmit={pay}>
            <label>Full name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
            <label>Email<input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
            <label>Phone<input required type="tel" pattern="[0-9+ \-]{10,15}" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
            <label>Delivery address<textarea required rows="2" value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
            <div className="field-row">
              <label>City<input required value={form.city} onChange={set('city')} autoComplete="address-level2" /></label>
              <label>Pincode<input required inputMode="numeric" pattern="[0-9]{6}" value={form.pincode} onChange={set('pincode')} autoComplete="postal-code" /></label>
            </div>
            <label>State<input required value={form.state} onChange={set('state')} autoComplete="address-level1" /></label>
            <label>Gift note <span className="opt">(optional)</span><input value={form.note} onChange={set('note')} maxLength={300} /></label>

            <div className="code-row">
              {quote?.coupon ? (
                <p className="code-on">{quote.coupon.code} applied <button type="button" className="link" onClick={removeCode}>Remove</button></p>
              ) : (
                <>
                  <input aria-label="Discount code" placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
                  <button type="button" className="add-btn" onClick={applyCode} disabled={!code}>Apply</button>
                </>
              )}
            </div>
            {codeMsg && !quote?.coupon && <p className="code-msg" role="status">{codeMsg}</p>}

            {error && <p className="error" role="alert">{error}</p>}
            <div className="drawer-foot">
              <div className="sums">
                <div><span>Subtotal</span><span>{formatINR(quote?.subtotal ?? total)}</span></div>
                {quote?.discount > 0 && <div><span>Discount</span><span>− {formatINR(quote.discount)}</span></div>}
                <div><span>Shipping</span><span>{quote ? (quote.shipping ? formatINR(quote.shipping) : 'Free') : '—'}</span></div>
              </div>
              <div className="total"><span>To pay</span><strong>{formatINR(toPay)}</strong></div>
              <button className="btn btn-solid wide" disabled={busy}>{busy ? 'Opening Razorpay…' : `Pay ${formatINR(toPay)}`}</button>
              <button type="button" className="link back" onClick={() => setStep('bag')}>Back to bag</button>
              <p className="secure">Secure payment by Razorpay · UPI, cards, netbanking & wallets</p>
              <p className="secure">By paying you agree to our <a href="/terms" target="_blank" rel="noopener">Terms</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</p>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}

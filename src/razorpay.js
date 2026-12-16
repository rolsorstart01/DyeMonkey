// Loads Razorpay Checkout once and runs a payment end to end:
// create order on our server -> open Razorpay -> verify signature on our server.
const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
let loader;

export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  loader ??= new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.onload = () => resolve(true);
    s.onerror = () => {
      loader = null;
      resolve(false);
    };
    document.body.appendChild(s);
  });
  return loader;
}

export async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

export async function payWithRazorpay({ items, customer, coupon }) {
  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
  if (!keyId) throw new Error('Payments are not set up yet (VITE_RAZORPAY_KEY_ID is missing).');
  if (!(await loadRazorpay())) throw new Error('Could not load Razorpay. Check your connection.');

  const order = await post('/api/create-order', { items, customer, coupon });

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: 'Dye Monkey',
      description: 'Hand-dyed, heart-made',
      prefill: { name: customer.name, email: customer.email, contact: customer.phone },
      notes: { address: customer.address },
      theme: { color: '#1B1A18' },
      handler: async (response) => {
        try {
          const v = await post('/api/verify-payment', response);
          resolve({ ...v, total: order.total, orderNumber: v.orderNumber ?? order.orderNumber });
        } catch (err) {
          reject(err);
        }
      },
      modal: { ondismiss: () => reject(new Error('Payment cancelled.')) },
    });
    rzp.on('payment.failed', (r) => reject(new Error(r.error?.description || 'Payment failed.')));
    rzp.open();
  });
}

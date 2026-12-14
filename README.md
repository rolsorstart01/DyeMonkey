# Dye Monkey — Vite + React shop with Razorpay

The Dye Monkey site rebuilt in Vite + React, with a bag and Razorpay checkout.
Priced pieces can be added to the bag and paid for online. "Price on request" pieces
(cushions, lamp covers, resortwear) link to Instagram instead.

## 1. Set up your Razorpay keys

1. Copy `.env.example` to `.env`.
2. In the Razorpay Dashboard go to **Account & Settings → API Keys → Generate Key**
   (switch to **Test Mode** first to try it without real money).
3. Fill in:

| Variable | What it is | Where it is used |
| --- | --- | --- |
| `VITE_RAZORPAY_KEY_ID` | Key Id, starts with `rzp_test_` or `rzp_live_` | Browser (Checkout) and server |
| `RAZORPAY_KEY_SECRET` | Key Secret, shown once when you generate the key | Server only — never share or commit it |
| `PORT` | Optional, payment server port (default 5000) | Server |

## 2. Run it

```bash
npm install
npm run dev        # site on http://localhost:5173, payment server on :5000
```

Test payment in Test Mode: pick UPI and use `success@razorpay`, or use a Razorpay test card.

## 3. Production

```bash
npm run build
npm start          # serves the built site and the /api routes on PORT
```

Host it anywhere that runs Node (Render, Railway, a VPS). Set the same two variables
in the host's environment settings. Static-only hosts won't work, since the server
has to keep the secret.

## How payment works

1. `POST /api/create-order` — the server prices the bag from `src/data/products.js`
   (never trusting prices from the browser) and creates a Razorpay order.
2. The browser opens Razorpay Checkout with that order.
3. `POST /api/verify-payment` — the server checks Razorpay's signature
   (HMAC-SHA256 of `order_id|payment_id` with your Key Secret) before showing success.

Orders appear in the Razorpay Dashboard under **Transactions → Orders**, with the
customer's name, phone, email, address and items in the order notes.

## Editing products

All 162 pieces live in `src/data/products.js` (name, description, price in rupees,
category, image). Set `price: null` for "Price on request". Images are in `public/images/`.

# Dye Monkey — shop, Supabase backend and admin panel

Vite + React shop with Razorpay checkout, an Express server, Supabase (Postgres) for
orders, and a full admin panel at **/admin** to view, pack, ship and refund orders.

- Priced pieces can be bought online. "Price on request" pieces (cushions, lamp covers,
  resortwear) link to Instagram, and can be sold through **Admin → Orders → New order**.
- The design is the porcelain/serif look (Cormorant Garamond + Jost) in both the shop and admin.

## 1. Set up Supabase (the database)

1. Create a project at [supabase.com](https://supabase.com) (the free tier is enough to start).
2. Open **SQL Editor → New query**, paste all of
   `supabase/migrations/20261216000000_dye_monkey_admin.sql`, and press **Run**.
   It creates the `dm_*` tables, turns on Row Level Security and locks them so the
   public Supabase API can't read or write anything. It's safe to run again.
3. In **Project Settings → API** copy the **Project URL** and the **service_role** key
   (or a `sb_secret_…` key). These go in `.env` below.

## 2. Fill in `.env`

Copy `.env.example` to `.env` and fill it in. Never commit `.env`.

| Variable | What it is | Needed? |
| --- | --- | --- |
| `VITE_RAZORPAY_KEY_ID` | Razorpay Key Id (`rzp_test_…` / `rzp_live_…`). Public. | Yes |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret. **Server only.** | Yes |
| `SUPABASE_URL` | Supabase Project URL | Yes, to save orders |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role / secret key. **Server only.** Bypasses RLS. | Yes, to save orders |
| `ADMIN_PASSWORD` | Admin panel password, checked on the server only. Use a long, unique password (16+ characters). | Yes |
| `ADMIN_SESSION_SECRET` | Long random string that signs admin sessions. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` | Strongly recommended |
| `ADMIN_SESSION_HOURS` | How long a sign-in lasts (default 12) | Optional |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook secret (see below) | Optional |
| `RESEND_API_KEY`, `EMAIL_FROM` | Customer emails through [Resend](https://resend.com) | Optional, premium |
| `PUBLIC_SITE_URL` | Your site's address, used in email links | With email |
| `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD` | Shiprocket API user | Optional, premium |
| `PORT`, `CORS_ORIGINS` | Server port and the sites allowed to call the API | Optional |

## 3. Run it

```bash
npm install
npm run dev        # shop on http://localhost:5173, admin on http://localhost:5173/admin
```

Test payment in Razorpay Test Mode: UPI `success@razorpay`, or a Razorpay test card.

Production:

```bash
npm run build
npm start          # serves the site, /admin and /api on PORT
```

Host it anywhere that runs Node (Render, Railway, a VPS) and set the same variables
there. Add your real domain to `CORS_ORIGINS`. Static-only hosts won't work, since the
server keeps the secrets.

## The admin panel (/admin)

| Area | What you can do |
| --- | --- |
| **Overview** | Revenue chart (7/30/90/365 days, vs previous period), orders, average order, repeat-customer rate, discounts given, abandoned checkouts, best sellers, low stock, fulfilment queue (to pack, to ship, priority, waiting 2+ days) |
| **Orders** | Tabs by status with counts, search (order no., name, email, phone, AWB, pincode), date and source filters, priority filter, bulk mark packed/shipped/delivered, bulk print packing slips / labels / invoices, CSV export |
| **Order page** | Status workflow (paid → packed → shipped → delivered, cancel, return), courier + tracking number with automatic tracking links (Delhivery, Blue Dart, DTDC, India Post, Xpressbees, Ekart, Shiprocket), print invoice (GST-ready) / packing slip / 4×6 label, refunds (full or partial, through Razorpay or recorded manually, optional restock), internal notes and full timeline, tags, priority star, edit address, email or WhatsApp the customer, customer's other orders |
| **New order** | Record Instagram / WhatsApp / in-person sales, including price-on-request pieces with your own price |
| **Inventory** | Change price, "was" price, stock and low-stock alert per piece; hide or feature pieces; bulk set stock / hide; sales in the last 30 days. Stock goes down when an order is paid and back up on cancel. The shop shows "Only 2 left" and "Sold out" automatically |
| **Customers** | Lifetime spend, order count, segments (repeat, VIP, never paid), tags, private notes, CSV export |
| **Discounts** | Percent or rupee codes, minimum bag, cap, usage limit, start/end dates, free shipping, on/off |
| **Activity** | Every sign-in (including wrong passwords) and every change, with IP address |
| **Settings** | Business details and GSTIN for invoices, flat shipping fee and free-shipping threshold, parcel size, which emails go out, connection status and feature list |

Shoppers also get a **Track Order** page at `/track` (order number + email).

### Premium options (need a paid outside service)

| Feature | Service | Turn on with |
| --- | --- | --- |
| One-click refunds to the customer | Razorpay (keeps its fee on refunds) | Works once Razorpay keys are set |
| Payment webhook (saves the order even if the customer closes the tab before the success screen) | Razorpay → Settings → Webhooks, URL `https://your-site/api/razorpay/webhook`, events `payment.captured` and `payment.failed` | `RAZORPAY_WEBHOOK_SECRET` |
| Automatic emails: confirmation, shipped with tracking, delivered, refund, and custom emails | Resend (free up to 3,000/month, then paid) | `RESEND_API_KEY`, `EMAIL_FROM` |
| Shiprocket: book the courier, get the AWB and label in one click | Shiprocket (charged per shipment) | `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, and set the pickup location name in Settings |

The Shiprocket integration follows Shiprocket's public API but has not been run against
a live Shiprocket account yet. Try it on one order first.

## Security

- The admin password is only in the server's `.env`. The browser sends it once to
  `/api/admin/login`; the server compares it in constant time and sets a signed, expiring
  token in an HttpOnly, Secure, SameSite=Strict cookie that page scripts can't read. Every
  admin API call checks that token. 5 wrong passwords from one IP
  lock sign-in for 15 minutes, and every attempt is in the Activity log.
- **Set `ADMIN_PASSWORD` to a long, unique password before the site goes live**, and set `ADMIN_SESSION_SECRET`.
- The Supabase service key and Razorpay secret never reach the browser. All tables have
  Row Level Security on with no public policies, so the public Supabase key can't read
  orders or customer details.
- Prices, discounts, stock and shipping are always worked out on the server, and payments
  are only marked paid after Razorpay's signature checks out.

## How an order flows

1. `POST /api/quote` prices the bag (catalogue + admin price changes, stock, discount code, shipping).
2. `POST /api/create-order` creates the Razorpay order and saves a **pending** order in Supabase.
3. Razorpay Checkout runs in the browser.
4. `POST /api/verify-payment` checks the signature, then `dm_mark_order_paid` marks the order paid,
   takes the stock and counts the coupon use in one transaction (safe to repeat; the webhook uses it too).
5. The order shows up in **Admin → Orders → Paid · to pack**.

Checkouts that never get paid stay **pending** and appear under **Abandoned**.

## Editing products

The 162 pieces live in `src/data/products.js` (name, description, price, category, image).
Use **Admin → Inventory** for day-to-day price, stock and visibility changes; edit the
file to add new pieces. Images are in `public/images/`.

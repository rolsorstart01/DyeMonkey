// Printable documents: tax invoice, packing slip and 4x6 shipping label.
// Opens a print window; the browser's "Save as PDF" works too.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const inr = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
const d = (x) => new Date(x).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const BASE_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Jost:wght@300;400;500&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Jost,sans-serif;font-weight:300;color:#1B1A18;font-size:12px}
.doc{padding:14mm;page-break-after:always}
.doc:last-child{page-break-after:auto}
.brand{font-family:'Cormorant Garamond',serif;font-size:22px;letter-spacing:.4em;text-transform:uppercase}
.wash{height:2px;width:90px;background:linear-gradient(90deg,#DCA8C4,#EBD9A2,#AFCDB4,#A3CFDA,#C3B0DC);margin:6px 0 16px}
h2{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:18px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:10px}
.row{display:flex;justify-content:space-between;gap:20px;margin-bottom:16px}
.small{font-size:10px;color:#6E6A63;letter-spacing:.14em;text-transform:uppercase;margin-bottom:3px}
table{width:100%;border-collapse:collapse;margin:10px 0}
th{text-align:left;font-weight:500;font-size:10px;letter-spacing:.14em;text-transform:uppercase;border-bottom:1px solid #1B1A18;padding:6px 4px}
td{border-bottom:1px solid #E0D9CD;padding:7px 4px;vertical-align:top}
.r{text-align:right}
.sum td{border:none;padding:3px 4px}
.sum .t td{font-weight:500;border-top:1px solid #1B1A18;padding-top:7px}
.foot{margin-top:24px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:14px;color:#6E6A63}
.box{width:18px;height:18px;border:1px solid #1B1A18;display:inline-block}
.thumb{width:44px;height:44px;object-fit:cover}
.label{width:4in;height:6in;padding:.25in;border:1px dashed #ccc;margin:0 auto;display:flex;flex-direction:column;gap:10px;page-break-after:always}
.label:last-child{page-break-after:auto}
.label .to{font-size:15px;line-height:1.45;border:2px solid #1B1A18;padding:10px}
.label .to strong{font-size:18px;display:block}
.label .pin{font-size:30px;font-weight:500;letter-spacing:.1em}
.label .meta{display:flex;justify-content:space-between;font-size:11px}
@media print{.label{border:none}@page{margin:0}}
`;

function invoice(o, items, s) {
  return `<section class="doc">
  <div class="row"><div><div class="brand">${esc(s.business_name || 'Dye Monkey')}</div><div class="wash"></div>
    <div>${esc(s.address).replace(/\n/g, '<br>')}</div><div>${esc(s.email)} ${esc(s.phone)}</div>${s.gstin ? `<div>GSTIN ${esc(s.gstin)}</div>` : ''}</div>
    <div style="text-align:right"><h2>${s.gstin ? 'Tax invoice' : 'Invoice'}</h2>
    <div class="small">Invoice no.</div><div>${esc((s.invoice_prefix || 'INV-') + o.order_number.replace(/^DM-/, ''))}</div>
    <div class="small" style="margin-top:6px">Order</div><div>${esc(o.order_number)} · ${d(o.paid_at || o.created_at)}</div></div></div>
  <div class="row"><div><div class="small">Bill & ship to</div><div><strong>${esc(o.customer_name)}</strong><br>${esc(o.shipping_address)}<br>${esc([o.shipping_city, o.shipping_state, o.pincode].filter(Boolean).join(', '))}<br>${esc(o.customer_phone)} · ${esc(o.customer_email)}</div></div>
  <div style="text-align:right"><div class="small">Payment</div><div>${esc(o.payment_status)}${o.razorpay_payment_id ? `<br>${esc(o.razorpay_payment_id)}` : ''}</div></div></div>
  <table><thead><tr><th>Item</th><th>SKU</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Amount</th></tr></thead><tbody>
  ${items.map((i) => `<tr><td>${esc(i.name)}<br><span style="color:#6E6A63">${esc(i.description)}</span></td><td>${esc(i.product_id)}</td><td class="r">${i.quantity}</td><td class="r">${inr(i.unit_price)}</td><td class="r">${inr(i.line_total)}</td></tr>`).join('')}
  </tbody></table>
  <table class="sum" style="width:45%;margin-left:auto">
   <tr><td>Subtotal</td><td class="r">${inr(o.subtotal)}</td></tr>
   ${o.discount ? `<tr><td>Discount${o.coupon_code ? ` (${esc(o.coupon_code)})` : ''}</td><td class="r">− ${inr(o.discount)}</td></tr>` : ''}
   <tr><td>Shipping</td><td class="r">${o.shipping_fee ? inr(o.shipping_fee) : 'Free'}</td></tr>
   <tr class="t"><td>Total</td><td class="r">${inr(o.total)}</td></tr>
   ${o.refunded_amount ? `<tr><td>Refunded</td><td class="r">− ${inr(o.refunded_amount)}</td></tr>` : ''}
  </table>
  ${s.gstin ? '<p class="small" style="margin-top:8px">Prices are inclusive of applicable GST.</p>' : ''}
  <p class="foot">${esc(s.invoice_footer || 'Thank you for choosing hand-dyed.')}</p></section>`;
}

function packingSlip(o, items, s) {
  return `<section class="doc">
  <div class="row"><div><div class="brand">${esc(s.business_name || 'Dye Monkey')}</div><div class="wash"></div></div>
  <div style="text-align:right"><h2>Packing slip</h2><div>${esc(o.order_number)}</div><div>${d(o.paid_at || o.created_at)}</div></div></div>
  <div class="row"><div><div class="small">Ship to</div><strong>${esc(o.customer_name)}</strong><br>${esc(o.shipping_address)}<br>${esc([o.shipping_city, o.shipping_state, o.pincode].filter(Boolean).join(', '))}<br>${esc(o.customer_phone)}</div>
  ${o.priority ? '<div><h2>★ Priority</h2></div>' : ''}</div>
  <table><thead><tr><th></th><th>Item</th><th>SKU</th><th class="r">Qty</th><th class="r">Packed</th></tr></thead><tbody>
  ${items.map((i) => `<tr><td>${i.image ? `<img class="thumb" src="${esc(location.origin + i.image)}">` : ''}</td><td>${esc(i.name)}<br><span style="color:#6E6A63">${esc(i.description)}</span></td><td>${esc(i.product_id)}</td><td class="r" style="font-size:16px">${i.quantity}</td><td class="r"><span class="box"></span></td></tr>`).join('')}
  </tbody></table>
  ${o.gift_note ? `<div style="margin-top:16px;border:1px solid #E0D9CD;padding:12px"><div class="small">Gift note</div><p class="foot" style="margin:0">${esc(o.gift_note)}</p></div>` : ''}
  <p class="foot">Every piece is dyed by hand, so no two are ever the same. Thank you. · @dye_monkey</p></section>`;
}

function label(o, items, s, ship) {
  return `<section class="label">
  <div class="meta"><span class="brand" style="font-size:14px">Dye Monkey</span><span>PREPAID · ${esc(o.order_number)}</span></div>
  <div class="to"><div class="small">Deliver to</div><strong>${esc(o.customer_name)}</strong>${esc(o.shipping_address)}<br>${esc([o.shipping_city, o.shipping_state].filter(Boolean).join(', '))}<div class="pin">${esc(o.pincode || '')}</div>Ph ${esc(o.customer_phone)}</div>
  ${o.tracking_number ? `<div><div class="small">${esc(o.courier || 'Courier')} AWB</div><div style="text-align:center;font-size:16px;letter-spacing:.2em">${esc(o.tracking_number)}</div></div>` : '<div class="small">Add a tracking number to print it here</div>'}
  <div class="meta"><span>${items.reduce((n, i) => n + i.quantity, 0)} item(s) · ${esc(ship.package_weight_kg || '')} kg</span><span>${d(o.paid_at || o.created_at)}</span></div>
  <div style="margin-top:auto;font-size:11px"><div class="small">From</div>${esc(s.business_name || 'Dye Monkey')}<br>${esc(s.address).replace(/\n/g, '<br>')}<br>${esc(s.phone)}</div>
  </section>`;
}

const KINDS = { invoice, slip: packingSlip, label };
const TITLES = { invoice: 'Invoice', slip: 'Packing slip', label: 'Shipping label' };

// docs: [{ order, items }]
export function printDocs(kind, docs, settings) {
  const w = window.open('', '_blank', 'width=900,height=1000');
  if (!w) return alert('Allow pop-ups for this site to print.');
  const body = docs.map(({ order, items }) => KINDS[kind](order, items, settings.store || {}, settings.shipping || {})).join('');
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${TITLES[kind]} · ${esc(docs.map((x) => x.order.order_number).join(', '))}</title><style>${BASE_CSS}</style></head><body>${body}</body></html>`);
  w.document.close();
  // Print from here rather than an inline <script>, which the Content Security Policy blocks.
  const fonts = w.document.fonts?.ready ?? Promise.resolve();
  fonts.then(() => setTimeout(() => w.print(), 300));
}

// Customer emails through Resend (https://resend.com). Optional: without
// RESEND_API_KEY the panel offers WhatsApp / mailto links instead.
const KEY = process.env.RESEND_API_KEY;
const FROM = process.env.EMAIL_FROM || 'Dye Monkey <orders@example.com>';
const SITE = process.env.PUBLIC_SITE_URL || 'http://localhost:5173';

export const emailConfigured = Boolean(KEY);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

function layout(title, body) {
  return `<!doctype html><html><body style="margin:0;background:#FBF9F5;font-family:Georgia,serif;color:#1B1A18">
<div style="max-width:560px;margin:0 auto;padding:40px 28px">
<p style="text-align:center;letter-spacing:.4em;text-transform:uppercase;font-size:20px;margin:0 0 6px">Dye Monkey</p>
<div style="height:2px;width:120px;margin:0 auto 32px;background:linear-gradient(90deg,#DCA8C4,#EBD9A2,#AFCDB4,#A3CFDA,#C3B0DC)"></div>
<h1 style="font-weight:normal;font-size:24px;letter-spacing:.08em">${esc(title)}</h1>
${body}
<p style="color:#6E6A63;font-size:13px;margin-top:36px">Hand-dyed, heart-made · <a href="https://www.instagram.com/dye_monkey" style="color:#6E6A63">@dye_monkey</a></p>
</div></body></html>`;
}

function itemsTable(items = []) {
  return `<table style="width:100%;border-collapse:collapse;font-size:15px;margin:18px 0">${items
    .map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #E0D9CD">${esc(i.name)} × ${i.quantity}</td>
      <td style="padding:8px 0;border-bottom:1px solid #E0D9CD;text-align:right">${inr(i.line_total)}</td></tr>`)
    .join('')}</table>`;
}

export function template(kind, order, extra = {}) {
  const track = `${SITE}/track?order=${encodeURIComponent(order.order_number)}&email=${encodeURIComponent(order.customer_email)}`;
  const hi = `<p>Hi ${esc(order.customer_name?.split(' ')[0] || 'there')},</p>`;
  switch (kind) {
    case 'paid':
      return {
        subject: `Order ${order.order_number} confirmed`,
        html: layout('Thank you for your order', `${hi}<p>We've received your payment for order <b>${esc(order.order_number)}</b>. Each piece is packed by hand, and we'll write again when it ships.</p>${itemsTable(extra.items)}<p style="text-align:right">Total <b>${inr(order.total)}</b></p><p><a href="${track}" style="color:#1B1A18">Track your order</a></p>`),
      };
    case 'shipped':
      return {
        subject: `Order ${order.order_number} is on its way`,
        html: layout('Your order has shipped', `${hi}<p>Order <b>${esc(order.order_number)}</b> is on its way${order.courier ? ` with ${esc(order.courier)}` : ''}.</p>${order.tracking_number ? `<p>Tracking number: <b>${esc(order.tracking_number)}</b></p>` : ''}<p><a href="${esc(order.tracking_url || track)}" style="color:#1B1A18">Track your parcel</a></p>`),
      };
    case 'delivered':
      return {
        subject: `Order ${order.order_number} delivered`,
        html: layout('Delivered', `${hi}<p>Order <b>${esc(order.order_number)}</b> has been delivered. We hope you love it. Tag us <b>@dye_monkey</b> so we can see it out in the world.</p>`),
      };
    case 'refunded':
      return {
        subject: `Refund for order ${order.order_number}`,
        html: layout('Refund processed', `${hi}<p>We've refunded <b>${inr(extra.amount)}</b> for order <b>${esc(order.order_number)}</b>. It usually reaches your account in 5–7 working days.</p>`),
      };
    default:
      return {
        subject: extra.subject || `About your order ${order.order_number}`,
        html: layout(extra.subject || 'A note from Dye Monkey', `${hi}${esc(extra.message || '').split('\n').map((l) => `<p>${l}</p>`).join('')}`),
      };
  }
}

export async function sendEmail(to, { subject, html }) {
  if (!KEY) throw Object.assign(new Error('Email is not set up (RESEND_API_KEY).'), { status: 400 });
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], subject, html }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Email failed to send.'), { status: 502 });
  return data;
}

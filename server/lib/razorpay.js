import crypto from 'node:crypto';
import Razorpay from 'razorpay';

export const KEY_ID = process.env.VITE_RAZORPAY_KEY_ID;
export const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
export const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

if (!KEY_ID || !KEY_SECRET) {
  console.warn(
    '[dye-monkey] Razorpay keys are missing. Copy .env.example to .env and set ' +
      'VITE_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Payments will fail until then.'
  );
}

export const razorpay = KEY_ID && KEY_SECRET ? new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET }) : null;

export function safeEqualHex(expected, given) {
  const a = Buffer.from(expected);
  const b = Buffer.from(String(given || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');

// Security headers and a small in-memory rate limiter.
//
// The limiter keeps counts in memory, so on Vercel each warm function instance
// counts on its own and counts reset on a cold start. It still stops simple
// scripted abuse. For a hard limit across instances, move the counts to a shared
// store (a Redis/KV database) later.

// Content Security Policy for the shop and admin. It allows Razorpay Checkout
// (script, iframe, API calls) and Google Fonts; everything else must come from
// this site. Keep it in sync with the "headers" block in vercel.json.
export const CSP = [
  "default-src 'self'",
  "script-src 'self' https://checkout.razorpay.com https://*.razorpay.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.razorpay.com",
  "frame-src https://*.razorpay.com",
  "form-action 'self' https://*.razorpay.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com" "https://api.razorpay.com")');
  res.setHeader('Content-Security-Policy', CSP);
  // HSTS only makes sense over HTTPS (Vercel, or a host behind an HTTPS proxy).
  if (req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  next();
}

const buckets = new Map();
let lastSweep = Date.now();

// rateLimit({ name, max, windowMs }) allows `max` requests per IP per window.
export function rateLimit({ name, max, windowMs, message = 'Too many requests. Please wait a few minutes and try again.' }) {
  return (req, res, next) => {
    const now = Date.now();
    if (now - lastSweep > 60_000) {
      for (const [k, v] of buckets) if (v.until < now) buckets.delete(k);
      lastSweep = now;
    }
    const key = `${name}:${req.ip || req.socket?.remoteAddress || 'unknown'}`;
    let b = buckets.get(key);
    if (!b || b.until < now) {
      b = { count: 0, until: now + windowMs };
      buckets.set(key, b);
    }
    b.count += 1;
    if (b.count > max) {
      res.setHeader('Retry-After', String(Math.ceil((b.until - now) / 1000)));
      return res.status(429).json({ error: message });
    }
    next();
  };
}

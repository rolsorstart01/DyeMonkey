// Admin sign-in. The password lives only in the server's environment (ADMIN_PASSWORD)
// and is never sent to the browser. A correct password gets a signed, expiring token
// (HMAC-SHA256 with ADMIN_SESSION_SECRET). Every /api/admin route checks that token.
import crypto from 'node:crypto';

const PASSWORD = process.env.ADMIN_PASSWORD || '';
let SECRET = process.env.ADMIN_SESSION_SECRET || '';
const TTL_HOURS = Number(process.env.ADMIN_SESSION_HOURS) || 12;

if (!PASSWORD) console.warn('[dye-monkey] ADMIN_PASSWORD is not set, so the admin panel is locked.');
if (!SECRET) {
  SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('[dye-monkey] ADMIN_SESSION_SECRET is not set. Using a random one, so admins are signed out on every restart.');
}

const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

export function checkPassword(input) {
  if (!PASSWORD) return false;
  return crypto.timingSafeEqual(sha(input), sha(PASSWORD));
}

export function issueToken() {
  const payload = b64(JSON.stringify({ sub: 'admin', iat: Date.now(), exp: Date.now() + TTL_HOURS * 3600_000 }));
  return { token: `${payload}.${sign(payload)}`, expiresInHours: TTL_HOURS };
}

export function verifyToken(token) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const a = Buffer.from(sign(payload));
  const b = Buffer.from(sig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

// 5 wrong passwords per IP per 15 minutes, then a lockout.
const attempts = new Map();
export function loginAllowed(ip) {
  const a = attempts.get(ip);
  return !a || a.until < Date.now() || a.count < 5;
}
export function recordFailure(ip) {
  const a = attempts.get(ip);
  if (!a || a.until < Date.now()) attempts.set(ip, { count: 1, until: Date.now() + 15 * 60_000 });
  else a.count += 1;
}
export const clearFailures = (ip) => attempts.delete(ip);

// The session token travels in an HttpOnly cookie, so page scripts can never read it.
// SameSite=Strict keeps other sites from sending it, and Path limits it to the admin API.
export const COOKIE = 'dm_admin';
const COOKIE_PATH = '/api/admin';

function cookieAttrs(req, maxAgeSeconds) {
  const secure = req.secure || process.env.VERCEL ? '; Secure' : '';
  return `; Path=${COOKIE_PATH}; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure}`;
}

export function setSessionCookie(req, res, token) {
  res.setHeader('Set-Cookie', `${COOKIE}=${token}${cookieAttrs(req, TTL_HOURS * 3600)}`);
}

export function clearSessionCookie(req, res) {
  res.setHeader('Set-Cookie', `${COOKIE}=${cookieAttrs(req, 0)}`);
}

function readCookie(req, name) {
  for (const part of String(req.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

export function requireAdmin(req, res, next) {
  // Cookie first; a Bearer header is still accepted for scripts and older tabs.
  const header = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const session = verifyToken(readCookie(req, COOKIE) || header);
  if (!session) return res.status(401).json({ error: 'Please sign in again.' });
  req.admin = session;
  next();
}

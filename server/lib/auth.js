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

export function requireAdmin(req, res, next) {
  const header = req.get('authorization') || '';
  const session = verifyToken(header.replace(/^Bearer\s+/i, ''));
  if (!session) return res.status(401).json({ error: 'Please sign in again.' });
  req.admin = session;
  next();
}

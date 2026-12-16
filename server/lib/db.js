// Supabase client for the server. Uses the service-role (secret) key, which bypasses
// Row Level Security, so it must never be sent to the browser.
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

export const db = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
export const dbConfigured = Boolean(db);

if (!db) {
  console.warn(
    '[dye-monkey] Supabase is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY). ' +
      'Payments still work, but orders are not saved and the admin panel is read-only empty.'
  );
}

// Throw on Supabase errors so routes can use try/catch.
export async function q(promise) {
  const { data, error, count } = await promise;
  if (error) throw Object.assign(new Error(error.message), { status: 500, details: error });
  return count != null ? { data, count } : data;
}

export function requireDb() {
  if (!db) throw Object.assign(new Error('Supabase is not configured on the server.'), { status: 503 });
  return db;
}

// ---------- settings (cached briefly) ----------
const DEFAULT_SETTINGS = {
  store: { business_name: 'Dye Monkey', email: '', phone: '', address: '', gstin: '', invoice_prefix: 'INV-', invoice_footer: '' },
  shipping: { flat_fee: 0, free_above: 0, default_courier: 'Delhivery', pickup_location: 'Primary', pickup_pincode: '',
    package_weight_kg: 0.5, package_length_cm: 30, package_breadth_cm: 25, package_height_cm: 5 },
  notifications: { email_on_paid: true, email_on_shipped: true, email_on_delivered: false },
};
let settingsCache = null;
let settingsAt = 0;

export async function getSettings(force = false) {
  if (!db) return structuredClone(DEFAULT_SETTINGS);
  if (!force && settingsCache && Date.now() - settingsAt < 30_000) return settingsCache;
  const rows = await q(db.from('dm_settings').select('key,value'));
  const out = structuredClone(DEFAULT_SETTINGS);
  for (const r of rows) out[r.key] = { ...(out[r.key] || {}), ...r.value };
  settingsCache = out;
  settingsAt = Date.now();
  return out;
}
export const clearSettingsCache = () => (settingsCache = null);

// ---------- inventory overrides (cached briefly) ----------
let invCache = null;
let invAt = 0;
export async function getInventory(force = false) {
  if (!db) return {};
  if (!force && invCache && Date.now() - invAt < 15_000) return invCache;
  const rows = await q(db.from('dm_inventory').select('*'));
  invCache = Object.fromEntries(rows.map((r) => [r.product_id, r]));
  invAt = Date.now();
  return invCache;
}
export const clearInventoryCache = () => (invCache = null);

export async function audit(actor, action, entity, entityId, details, ip) {
  if (!db) return;
  const { error } = await db.from('dm_audit_log').insert({ actor, action, entity, entity_id: entityId, details, ip });
  if (error) console.error('[audit]', error.message);
}

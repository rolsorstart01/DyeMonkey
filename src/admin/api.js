// Admin API client. The session token lives in sessionStorage (cleared when the tab
// closes). The password itself is only ever sent once, to /api/admin/login.
const KEY = 'dm-admin-token';
let onSignedOut = () => {};

export const auth = {
  get token() {
    return sessionStorage.getItem(KEY);
  },
  set(token) {
    sessionStorage.setItem(KEY, token);
  },
  clear() {
    sessionStorage.removeItem(KEY);
  },
  onSignedOut(fn) {
    onSignedOut = fn;
  },
};

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && path !== '/login') {
    auth.clear();
    onSignedOut();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// CSV downloads need the auth header, so fetch as a blob.
export async function download(path, filename) {
  const res = await fetch(`/api/admin${path}`, { headers: { Authorization: `Bearer ${auth.token}` } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Export failed');
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const inr = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
export const date = (d, time = false) =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', ...(time ? { hour: 'numeric', minute: '2-digit' } : { year: 'numeric' }) }) : '—';
export const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

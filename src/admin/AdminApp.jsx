import { useEffect, useState } from 'react';
import { api, auth } from './api.js';
import { Link, Router, Toasts, useRouter } from './ui.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Orders from './pages/Orders.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import NewOrder from './pages/NewOrder.jsx';
import Inventory from './pages/Inventory.jsx';
import Coupons from './pages/Coupons.jsx';
import Customers, { CustomerDetail } from './pages/Customers.jsx';
import Activity from './pages/Activity.jsx';
import Settings from './pages/Settings.jsx';
import './admin.css';

function Login({ onIn }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { token } = await api('/login', { method: 'POST', body: { password } });
      auth.set(token);
      onIn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      setPassword('');
    }
  }
  return (
    <div className="login">
      <form onSubmit={submit} className="login-card">
        <p className="wordmark">Dye Monkey</p>
        <hr className="dye-line" />
        <p className="eyebrow">Atelier · Admin</p>
        <label className="field">
          <span>Password</span>
          <input type="password" autoFocus required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn solid wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="muted small" href="/">← Back to the shop</a>
      </form>
    </div>
  );
}

const NAV = [
  ['/admin', 'Overview'],
  ['/admin/orders', 'Orders'],
  ['/admin/inventory', 'Inventory'],
  ['/admin/customers', 'Customers'],
  ['/admin/coupons', 'Discounts'],
  ['/admin/activity', 'Activity'],
  ['/admin/settings', 'Settings'],
];

function Shell({ onOut }) {
  const { path } = useRouter();
  const [menu, setMenu] = useState(false);
  const [session, setSession] = useState(null);
  const p = path.split('?')[0].replace(/\/$/, '') || '/admin';

  useEffect(() => {
    api('/session').then(setSession).catch(() => {});
  }, []);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenu(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [menu]);

  let page;
  let m;
  if (p === '/admin') page = <Dashboard />;
  else if (p === '/admin/orders') page = <Orders />;
  else if (p === '/admin/orders/new') page = <NewOrder />;
  else if ((m = p.match(/^\/admin\/orders\/([\w-]+)$/))) page = <OrderDetail id={m[1]} />;
  else if (p === '/admin/inventory') page = <Inventory />;
  else if (p === '/admin/customers') page = <Customers />;
  else if ((m = p.match(/^\/admin\/customers\/([\w-]+)$/))) page = <CustomerDetail id={m[1]} />;
  else if (p === '/admin/coupons') page = <Coupons />;
  else if (p === '/admin/activity') page = <Activity />;
  else if (p === '/admin/settings') page = <Settings />;
  else page = <p>Page not found. <Link to="/admin">Go to the overview</Link></p>;

  const active = (to) => (to === '/admin' ? p === '/admin' : p.startsWith(to));

  return (
    <div className="admin">
      <div className={`side-scrim ${menu ? 'show' : ''}`} onClick={() => setMenu(false)} aria-hidden="true" />
      <aside id="admin-nav" className={`side ${menu ? 'open' : ''}`}>
        <button className="side-x" onClick={() => setMenu(false)} aria-label="Close menu">×</button>
        <Link to="/admin" className="wordmark">Dye Monkey</Link>
        <p className="eyebrow">Atelier admin</p>
        <nav>
          {NAV.map(([to, label]) => (
            <Link key={to} to={to} className={active(to) ? 'on' : ''}>{label}</Link>
          ))}
        </nav>
        <div className="side-foot">
          <a href="/" target="_blank" rel="noopener">View shop ↗</a>
          <button className="link" onClick={() => { auth.clear(); onOut(); }}>Sign out</button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className={`burger menu-btn ${menu ? 'is-open' : ''}`} onClick={() => setMenu(!menu)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="admin-nav"><span /><span /><span /></button>
          <Link to="/admin" className="wordmark">Dye Monkey</Link>
          <a className="topbar-shop" href="/" target="_blank" rel="noopener" aria-label="View shop">Shop ↗</a>
        </header>
        {session && !session.dbConfigured && (
          <div className="banner">Supabase is not connected yet, so there are no saved orders. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in <code>.env</code> and run the SQL in <code>supabase/migrations</code>. See the README.</div>
        )}
        <main className="content">{page}</main>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [signedIn, setSignedIn] = useState(Boolean(auth.token));
  useEffect(() => {
    document.title = 'Admin · Dye Monkey';
    auth.onSignedOut(() => setSignedIn(false));
  }, []);
  return (
    <Toasts>
      <Router>{signedIn ? <Shell onOut={() => setSignedIn(false)} /> : <Login onIn={() => setSignedIn(true)} />}</Router>
    </Toasts>
  );
}

import { useEffect, useState } from 'react';
import { STATUSES, STATUS_LABEL } from '../../shared/fulfilment.js';
import { api, download, inr, date } from '../api.js';
import { printDocs } from '../print.js';
import { Empty, Link, Pill, PayPill, useLoad, useQuery, useRouter, useToast } from '../ui.jsx';

const TABS = [['', 'All'], ['open', 'To fulfil'], ...STATUSES.filter((s) => s !== 'pending').map((s) => [s, STATUS_LABEL[s]]), ['abandoned', 'Abandoned']];

export default function Orders() {
  const query = useQuery();
  const { go } = useRouter();
  const toast = useToast();
  const [search, setSearch] = useState(query.q || '');
  const [selected, setSelected] = useState(new Set());
  const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v)).toString();
  const { data, error, loading, reload } = useLoad(() => api(`/orders?${qs}`), [qs]);

  useEffect(() => setSelected(new Set()), [qs]);
  const setQ = (patch) => {
    const next = { ...query, page: '', ...patch };
    const s = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString();
    go(`/admin/orders${s ? `?${s}` : ''}`, true);
  };
  const rows = data?.rows || [];
  const allOn = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  async function bulk(status) {
    try {
      const r = await api('/orders/bulk', { method: 'POST', body: { ids: [...selected], status } });
      toast(`${r.done.length} order(s) marked ${STATUS_LABEL[status].toLowerCase()}${r.skipped.length ? `, ${r.skipped.length} skipped` : ''}`, r.skipped.length ? 'err' : 'ok');
      setSelected(new Set());
      reload();
    } catch (e) { toast(e.message, 'err'); }
  }
  async function bulkPrint(kind) {
    try {
      const [docs, settings] = await Promise.all([
        Promise.all([...selected].map((id) => api(`/orders/${id}`))),
        api('/settings'),
      ]);
      printDocs(kind, docs, settings);
    } catch (e) { toast(e.message, 'err'); }
  }
  async function exportCsv() {
    try { await download(`/orders/export.csv?${qs}`, `dye-monkey-orders-${new Date().toISOString().slice(0, 10)}.csv`); }
    catch (e) { toast(e.message, 'err'); }
  }

  const pages = data ? Math.max(1, Math.ceil(data.count / data.size)) : 1;
  const count = (k) => (k === 'open' ? (data?.counts?.paid || 0) + (data?.counts?.packed || 0) : k === 'abandoned' ? data?.counts?.pending : k ? data?.counts?.[k] : null);

  return (
    <>
      <div className="page-head">
        <div><p className="eyebrow">Fulfilment</p><h1>Orders</h1></div>
        <div className="actions">
          <button className="btn" onClick={exportCsv}>Export CSV</button>
          <Link to="/admin/orders/new" className="btn solid">New order</Link>
        </div>
      </div>

      <div className="tabs-row" role="tablist">
        {TABS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={(query.status || '') === k} className={(query.status || '') === k ? 'on' : ''} onClick={() => setQ({ status: k })}>
            {label}{count(k) ? <em>{count(k)}</em> : null}
          </button>
        ))}
      </div>

      <div className="filters">
        <form onSubmit={(e) => { e.preventDefault(); setQ({ q: search }); }} className="search">
          <input type="search" placeholder="Search order no., name, email, phone, AWB, pincode" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search orders" />
        </form>
        <label>From <input type="date" value={query.from || ''} onChange={(e) => setQ({ from: e.target.value })} /></label>
        <label>To <input type="date" value={query.to || ''} onChange={(e) => setQ({ to: e.target.value })} /></label>
        <select value={query.source || ''} onChange={(e) => setQ({ source: e.target.value })} aria-label="Source">
          <option value="">All sources</option><option value="website">Website</option><option value="instagram">Instagram</option>
          <option value="whatsapp">WhatsApp</option><option value="in-person">In person</option><option value="manual">Manual</option>
        </select>
        <label className="check"><input type="checkbox" checked={query.priority === '1'} onChange={(e) => setQ({ priority: e.target.checked ? '1' : '' })} /> Priority only</label>
        {(query.q || query.from || query.to || query.source || query.priority) && <button className="link" onClick={() => { setSearch(''); go('/admin/orders' + (query.status ? `?status=${query.status}` : ''), true); }}>Clear</button>}
      </div>

      {selected.size > 0 && (
        <div className="bulkbar">
          <strong>{selected.size} selected</strong>
          <button onClick={() => bulk('packed')}>Mark packed</button>
          <button onClick={() => bulk('shipped')}>Mark shipped</button>
          <button onClick={() => bulk('delivered')}>Mark delivered</button>
          <span className="sep" />
          <button onClick={() => bulkPrint('slip')}>Print packing slips</button>
          <button onClick={() => bulkPrint('label')}>Print labels</button>
          <button onClick={() => bulkPrint('invoice')}>Print invoices</button>
          <button className="link" onClick={() => setSelected(new Set())}>Clear</button>
        </div>
      )}

      {error && <p className="err">{error}</p>}
      {loading && !data && <p className="muted">Loading…</p>}
      {data && !rows.length && <Empty title="No orders here">{query.q ? 'Try a different search.' : 'Paid orders from the shop appear here automatically.'}</Empty>}
      {rows.length > 0 && (
        <div className="table-wrap">
          <table className="table orders">
            <thead>
              <tr>
                <th><input type="checkbox" aria-label="Select all" checked={allOn} onChange={() => setSelected(allOn ? new Set() : new Set(rows.map((r) => r.id)))} /></th>
                <th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Status</th><th>Payment</th><th>Shipping</th><th className="num">Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} className={selected.has(o.id) ? 'sel' : ''}>
                  <td><input type="checkbox" aria-label={`Select ${o.order_number}`} checked={selected.has(o.id)} onChange={() => toggle(o.id)} /></td>
                  <td><Link to={`/admin/orders/${o.id}`} className="strong">{o.order_number}</Link>{o.priority && <span className="flag" title="Priority">★</span>}{o.source !== 'website' && <span className="src">{o.source}</span>}</td>
                  <td className="muted">{date(o.created_at, true)}</td>
                  <td>{o.customer_name}<small>{[o.shipping_city, o.pincode].filter(Boolean).join(' · ')}</small></td>
                  <td>{o.items}</td>
                  <td><Pill status={o.status} /></td>
                  <td><PayPill status={o.payment_status} /></td>
                  <td className="muted">{o.tracking_number ? <>{o.courier}<small>{o.tracking_number}</small></> : '—'}</td>
                  <td className="num">{inr(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.count > data.size && (
        <div className="pager">
          <button disabled={data.page <= 1} onClick={() => setQ({ page: String(data.page - 1) })}>← Previous</button>
          <span>Page {data.page} of {pages} · {data.count} orders</span>
          <button disabled={data.page >= pages} onClick={() => setQ({ page: String(data.page + 1) })}>Next →</button>
        </div>
      )}
    </>
  );
}

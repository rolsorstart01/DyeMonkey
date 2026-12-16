import { useState } from 'react';
import { api, download, inr, date } from '../api.js';
import { Empty, Link, Pill, useLoad, useToast } from '../ui.jsx';

export default function Customers() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [applied, setApplied] = useState('');
  const [segment, setSegment] = useState('');
  const [sort, setSort] = useState('last_order_at');
  const [page, setPage] = useState(1);
  const qs = new URLSearchParams({ q: applied, segment, sort, page }).toString();
  const { data, error } = useLoad(() => api(`/customers?${qs}`), [qs]);

  return (
    <>
      <div className="page-head">
        <div><p className="eyebrow">People</p><h1>Customers</h1></div>
        <div className="actions"><button className="btn" onClick={() => download('/customers.csv', 'dye-monkey-customers.csv').catch((e) => toast(e.message, 'err'))}>Export CSV</button></div>
      </div>
      <div className="filters">
        <form className="search" onSubmit={(e) => { e.preventDefault(); setPage(1); setApplied(q); }}>
          <input type="search" placeholder="Search name, email, phone, city" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
        </form>
        <div className="seg">
          {[['', 'All'], ['repeat', 'Repeat'], ['vip', 'VIP ₹5k+'], ['none', 'Never paid']].map(([k, l]) => (
            <button key={k} className={segment === k ? 'on' : ''} onClick={() => { setPage(1); setSegment(k); }}>{l}</button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="last_order_at">Latest order</option><option value="lifetime_value">Most spent</option><option value="orders_count">Most orders</option><option value="created_at">Newest</option>
        </select>
      </div>
      {error && <p className="err">{error}</p>}
      {data && !data.rows.length && <Empty title="No customers yet">Everyone who checks out appears here.</Empty>}
      {data?.rows.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Customer</th><th>Location</th><th className="num">Orders</th><th className="num">Spent</th><th>Last order</th><th>Tags</th></tr></thead>
            <tbody>
              {data.rows.map((c) => (
                <tr key={c.id}>
                  <td><Link to={`/admin/customers/${c.id}`} className="strong">{c.name || c.email}</Link><small>{c.email}</small></td>
                  <td className="muted">{[c.city, c.pincode].filter(Boolean).join(' · ') || '—'}</td>
                  <td className="num">{c.orders_count}</td>
                  <td className="num">{inr(c.lifetime_value)}</td>
                  <td className="muted">{date(c.last_order_at)}</td>
                  <td>{c.tags?.map((t) => <span key={t} className="tag">{t}</span>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.count > data.size && (
        <div className="pager">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>← Previous</button>
          <span>Page {page} of {Math.ceil(data.count / data.size)}</span>
          <button disabled={page * data.size >= data.count} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}
    </>
  );
}

export function CustomerDetail({ id }) {
  const toast = useToast();
  const { data, error, reload } = useLoad(() => api(`/customers/${id}`), [id]);
  const [notes, setNotes] = useState(null);
  const [tag, setTag] = useState('');
  if (error) return <p className="err">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;
  const { customer: c, orders } = data;
  const save = (body) => api(`/customers/${id}`, { method: 'PATCH', body }).then(() => { toast('Saved'); reload(); }).catch((e) => toast(e.message, 'err'));
  return (
    <>
      <div className="page-head">
        <div><p className="eyebrow"><Link to="/admin/customers">Customers</Link></p><h1>{c.name || c.email}</h1><p className="muted">Customer since {date(c.created_at)}</p></div>
      </div>
      <div className="kpis three">
        <div className="kpi"><span>Orders</span><strong>{c.orders_count}</strong></div>
        <div className="kpi"><span>Lifetime spend</span><strong>{inr(c.lifetime_value)}</strong></div>
        <div className="kpi"><span>Average order</span><strong>{inr(c.orders_count ? c.lifetime_value / c.orders_count : 0)}</strong></div>
      </div>
      <div className="detail">
        <div className="col">
          <section className="apanel">
            <h2>Orders</h2>
            <table className="table"><tbody>
              {orders.map((o) => <tr key={o.id}><td><Link to={`/admin/orders/${o.id}`}>{o.order_number}</Link></td><td>{date(o.created_at)}</td><td><Pill status={o.status} /></td><td className="num">{inr(o.total)}</td></tr>)}
            </tbody></table>
          </section>
        </div>
        <div className="col side-col">
          <section className="apanel">
            <h2>Contact</h2>
            <p><a href={`mailto:${c.email}`}>{c.email}</a></p>
            <p>{c.phone}</p>
            <p className="pre">{c.address}{'\n'}{[c.city, c.state, c.pincode].filter(Boolean).join(', ')}</p>
          </section>
          <section className="apanel">
            <h2>Tags</h2>
            <div className="tags">
              {c.tags.map((t) => <span key={t} className="tag">{t}<button onClick={() => save({ tags: c.tags.filter((x) => x !== t) })} aria-label={`Remove ${t}`}>×</button></span>)}
              <form onSubmit={(e) => { e.preventDefault(); if (tag.trim()) save({ tags: [...new Set([...c.tags, tag.trim()])] }); setTag(''); }}>
                <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Add tag, e.g. wholesale" aria-label="Add tag" />
              </form>
            </div>
          </section>
          <section className="apanel">
            <h2>Private notes</h2>
            <textarea rows="5" value={notes ?? c.notes ?? ''} onChange={(e) => setNotes(e.target.value)} placeholder="Sizes, favourite colours, anything to remember" />
            {notes != null && notes !== (c.notes ?? '') && <button className="btn" onClick={() => save({ notes }).then(() => setNotes(null))}>Save notes</button>}
          </section>
        </div>
      </div>
    </>
  );
}

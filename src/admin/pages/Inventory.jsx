import { useMemo, useState } from 'react';
import { api, inr } from '../api.js';
import { useLoad, useToast } from '../ui.jsx';

function Row({ r, onSave, selected, toggle }) {
  const [f, setF] = useState({ price: r.price ?? '', stock: r.stock ?? '', low: r.low });
  const dirty = String(f.price) !== String(r.price ?? '') || String(f.stock) !== String(r.stock ?? '') || String(f.low) !== String(r.low);
  const state = r.hidden ? 'hidden' : r.stock === 0 ? 'out' : r.stock != null && r.stock <= r.low ? 'low' : '';
  return (
    <tr className={selected ? 'sel' : ''}>
      <td><input type="checkbox" checked={selected} onChange={toggle} aria-label={`Select ${r.name}`} /></td>
      <td><div className="prod"><img src={r.image} alt="" /><span>{r.name}<small>{r.id} · {r.desc}</small></span></div></td>
      <td>
        <input className="cell" type="number" min="0" value={f.price} placeholder={r.basePrice ?? "on request"} onChange={(e) => setF({ ...f, price: e.target.value })} aria-label="Price" />
        {r.basePrice != null && r.price !== r.basePrice && <small>was {inr(r.basePrice)}</small>}
      </td>
      <td><input className="cell" type="number" min="0" value={f.stock} placeholder="∞" onChange={(e) => setF({ ...f, stock: e.target.value })} aria-label="Stock" /></td>
      <td><input className="cell sm" type="number" min="0" value={f.low} onChange={(e) => setF({ ...f, low: e.target.value })} aria-label="Low stock alert at" /></td>
      <td className="num">{r.sold30 || '—'}</td>
      <td>
        {state === 'out' && <span className="pill s-cancelled">Sold out</span>}
        {state === 'low' && <span className="pill s-paid">Low</span>}
        {state === 'hidden' && <span className="pill s-pending">Hidden</span>}
        {r.featured && <span className="pill s-delivered">Featured</span>}
      </td>
      <td><div className="row-btns">
        {dirty && <button className="btn sm solid" onClick={() => onSave(r.id, f)}>Save</button>}
        <button className="link" onClick={() => onSave(r.id, { hidden: !r.hidden })}>{r.hidden ? 'Show' : 'Hide'}</button>
        <button className="link" onClick={() => onSave(r.id, { featured: !r.featured })}>{r.featured ? 'Unfeature' : 'Feature'}</button>
      </div></td>
    </tr>
  );
}

export default function Inventory() {
  const toast = useToast();
  const { data, error, reload } = useLoad(() => api('/inventory'), []);
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [view, setView] = useState('');
  const [sel, setSel] = useState(new Set());
  const [bulkStock, setBulkStock] = useState('');

  const rows = useMemo(() => {
    if (!data) return [];
    const s = q.toLowerCase();
    return data.rows.filter((r) =>
      (!cat || r.category === cat) &&
      (!s || `${r.id} ${r.name} ${r.desc}`.toLowerCase().includes(s)) &&
      (!view || (view === 'low' && r.stock != null && r.stock <= r.low) || (view === 'hidden' && r.hidden) || (view === 'buyable' && r.price != null && !r.hidden) || (view === 'request' && r.price == null))
    );
  }, [data, cat, q, view]);

  async function save(id, f) {
    try { await api(`/inventory/${id}`, { method: 'PATCH', body: f }); toast('Saved'); reload(); }
    catch (e) { toast(e.message, 'err'); }
  }
  async function bulk(patch) {
    try { const r = await api('/inventory/bulk', { method: 'POST', body: { ids: [...sel], patch } }); toast(`${r.count} products updated`); setSel(new Set()); reload(); }
    catch (e) { toast(e.message, 'err'); }
  }
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <>
      <div className="page-head">
        <div><p className="eyebrow">Catalogue</p><h1>Inventory</h1><p className="muted">Change prices, stock and visibility without touching code. Empty stock means "not tracked". Stock goes down when an order is paid and back up on cancel.</p></div>
      </div>
      <div className="filters">
        <input type="search" className="search" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {data?.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={view} onChange={(e) => setView(e.target.value)} aria-label="Show">
          <option value="">Everything</option><option value="low">Low or sold out</option><option value="hidden">Hidden</option><option value="buyable">Buyable online</option><option value="request">Price on request</option>
        </select>
        <span className="muted">{rows.length} products</span>
      </div>
      {sel.size > 0 && (
        <div className="bulkbar">
          <strong>{sel.size} selected</strong>
          <input type="number" min="0" placeholder="stock" value={bulkStock} onChange={(e) => setBulkStock(e.target.value)} aria-label="Set stock to" />
          <button onClick={() => bulk({ stock: bulkStock })} disabled={bulkStock === ''}>Set stock</button>
          <button onClick={() => bulk({ stock: '' })}>Stop tracking</button>
          <button onClick={() => bulk({ hidden: true })}>Hide</button>
          <button onClick={() => bulk({ hidden: false })}>Show</button>
          <button className="link" onClick={() => setSel(new Set())}>Clear</button>
        </div>
      )}
      {error && <p className="err">{error}</p>}
      {!data && !error && <p className="muted">Loading…</p>}
      {data && (
        <div className="table-wrap">
          <table className="table inv">
            <thead><tr>
              <th><input type="checkbox" aria-label="Select all" checked={rows.length > 0 && rows.every((r) => sel.has(r.id))} onChange={(e) => setSel(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())} /></th>
              <th>Product</th><th>Price ₹</th><th>Stock</th><th>Alert at</th><th className="num">Sold 30d</th><th></th><th></th>
            </tr></thead>
            <tbody>{rows.map((r) => <Row key={`${r.id}-${r.price}-${r.stock}-${r.low}`} r={r} onSave={save} selected={sel.has(r.id)} toggle={() => toggle(r.id)} />)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

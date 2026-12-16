import { useState } from 'react';
import { api, inr, date } from '../api.js';
import { Empty, Field, Modal, useLoad, useToast } from '../ui.jsx';

const BLANK = { code: '', description: '', kind: 'percent', value: 10, min_subtotal: 0, max_discount: '', usage_limit: '', free_shipping: false, active: true, starts_at: '', ends_at: '' };
const toLocal = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default function Coupons() {
  const toast = useToast();
  const { data, error, reload } = useLoad(() => api('/coupons'), []);
  const [edit, setEdit] = useState(null);

  async function save(f) {
    try {
      if (edit.isNew) await api('/coupons', { method: 'POST', body: f });
      else {
        const { code, ...rest } = f;
        await api(`/coupons/${encodeURIComponent(code)}`, { method: 'PATCH', body: rest });
      }
      toast('Discount saved');
      setEdit(null);
      reload();
    } catch (e) { toast(e.message, 'err'); }
  }
  async function toggle(c) {
    try { await api(`/coupons/${encodeURIComponent(c.code)}`, { method: 'PATCH', body: { active: !c.active } }); reload(); } catch (e) { toast(e.message, 'err'); }
  }
  async function remove(c) {
    if (!confirm(`Delete ${c.code}?`)) return;
    try { await api(`/coupons/${encodeURIComponent(c.code)}`, { method: 'DELETE' }); reload(); } catch (e) { toast(e.message, 'err'); }
  }

  const status = (c) => !c.active ? 'Off' : c.ends_at && new Date(c.ends_at) < new Date() ? 'Expired' : c.usage_limit != null && c.used_count >= c.usage_limit ? 'Used up' : c.starts_at && new Date(c.starts_at) > new Date() ? 'Scheduled' : 'Live';

  return (
    <>
      <div className="page-head">
        <div><p className="eyebrow">Marketing</p><h1>Discount codes</h1><p className="muted">Customers type these at checkout. The server checks every rule, so codes can't be faked.</p></div>
        <div className="actions"><button className="btn solid" onClick={() => setEdit({ ...BLANK, isNew: true })}>New code</button></div>
      </div>
      {error && <p className="err">{error}</p>}
      {data && !data.length && <Empty title="No discount codes yet"><button className="btn" onClick={() => setEdit({ ...BLANK, code: 'WELCOME10', description: '10% off your first piece', isNew: true })}>Create WELCOME10</button></Empty>}
      {data?.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Code</th><th>Discount</th><th>Rules</th><th>Used</th><th>Runs</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.code}>
                  <td><code className="code">{c.code}</code><small>{c.description}</small></td>
                  <td>{c.kind === 'percent' ? `${c.value}% off` : `${inr(c.value)} off`}{c.free_shipping && <small>+ free shipping</small>}</td>
                  <td className="muted">{c.min_subtotal ? `Min ${inr(c.min_subtotal)}` : 'Any bag'}{c.max_discount ? ` · max ${inr(c.max_discount)}` : ''}</td>
                  <td>{c.used_count}{c.usage_limit ? ` / ${c.usage_limit}` : ''}</td>
                  <td className="muted">{c.starts_at || c.ends_at ? `${c.starts_at ? date(c.starts_at) : 'now'} → ${c.ends_at ? date(c.ends_at) : 'open'}` : 'Always'}</td>
                  <td><span className={`pill ${status(c) === 'Live' ? 's-delivered' : 's-pending'}`}>{status(c)}</span></td>
                  <td><div className="row-btns">
                    <button className="link" onClick={() => setEdit({ ...c, starts_at: toLocal(c.starts_at), ends_at: toLocal(c.ends_at), max_discount: c.max_discount ?? '', usage_limit: c.usage_limit ?? '' })}>Edit</button>
                    <button className="link" onClick={() => toggle(c)}>{c.active ? 'Turn off' : 'Turn on'}</button>
                    <button className="link neg" onClick={() => remove(c)}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {edit && <CouponForm initial={edit} onClose={() => setEdit(null)} onSave={save} />}
    </>
  );
}

function CouponForm({ initial, onClose, onSave }) {
  const [f, setF] = useState(initial);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <Modal title={initial.isNew ? 'New discount code' : `Edit ${initial.code}`} onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); const { isNew, used_count, created_at, ...body } = f; onSave(body); }}>
        <Field label="Code" hint="Letters and numbers, e.g. DIWALI15"><input required disabled={!initial.isNew} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></Field>
        <Field label="Description (for you)"><input value={f.description || ''} onChange={set('description')} /></Field>
        <div className="grid2">
          <Field label="Type"><select value={f.kind} onChange={set('kind')}><option value="percent">Percent off</option><option value="flat">Rupees off</option></select></Field>
          <Field label={f.kind === 'percent' ? 'Percent' : 'Rupees'}><input type="number" min="1" max={f.kind === 'percent' ? 100 : undefined} required value={f.value} onChange={set('value')} /></Field>
        </div>
        <div className="grid2">
          <Field label="Minimum bag (₹)"><input type="number" min="0" value={f.min_subtotal} onChange={set('min_subtotal')} /></Field>
          <Field label="Max discount (₹)" hint="Blank = no cap"><input type="number" min="0" value={f.max_discount} onChange={set('max_discount')} /></Field>
        </div>
        <div className="grid2">
          <Field label="Starts"><input type="date" value={f.starts_at} onChange={set('starts_at')} /></Field>
          <Field label="Ends"><input type="date" value={f.ends_at} onChange={set('ends_at')} /></Field>
        </div>
        <Field label="Total uses allowed" hint="Blank = unlimited"><input type="number" min="1" value={f.usage_limit} onChange={set('usage_limit')} /></Field>
        <label className="check"><input type="checkbox" checked={f.free_shipping} onChange={set('free_shipping')} /> Also gives free shipping</label>
        <label className="check"><input type="checkbox" checked={f.active} onChange={set('active')} /> Active</label>
        <button className="btn solid">Save</button>
      </form>
    </Modal>
  );
}

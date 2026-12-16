import { useState } from 'react';
import { api, date } from '../api.js';
import { Empty, useLoad } from '../ui.jsx';

const LABEL = {
  login: 'Signed in', 'login.failed': 'Wrong password attempt', 'order.status': 'Changed order status', 'order.update': 'Edited order',
  'order.create': 'Created order', 'order.refund': 'Refunded', 'order.email': 'Emailed customer', 'order.shiprocket': 'Created Shiprocket shipment',
  'orders.export': 'Exported orders', 'customers.export': 'Exported customers', 'inventory.update': 'Edited product', 'inventory.bulk': 'Bulk edited products',
  'coupon.create': 'Created discount', 'coupon.update': 'Edited discount', 'coupon.delete': 'Deleted discount', 'customer.update': 'Edited customer', 'settings.update': 'Changed settings',
};

export default function Activity() {
  const [before, setBefore] = useState(null);
  const [all, setAll] = useState([]);
  const { data, error } = useLoad(() => api(`/audit${before ? `?before=${before}` : ''}`).then((rows) => { setAll((a) => (before ? [...a, ...rows] : rows)); return rows; }), [before]);
  return (
    <>
      <div className="page-head"><div><p className="eyebrow">Security</p><h1>Activity log</h1><p className="muted">Every sign-in and change made in this panel, with the IP address it came from.</p></div></div>
      {error && <p className="err">{error}</p>}
      {data && !all.length && <Empty title="Nothing logged yet" />}
      {all.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>When</th><th>What</th><th>On</th><th>Details</th><th>IP</th></tr></thead>
            <tbody>
              {all.map((a) => (
                <tr key={a.id} className={a.action === 'login.failed' ? 'warn' : ''}>
                  <td className="muted">{date(a.created_at, true)}</td>
                  <td>{LABEL[a.action] || a.action}</td>
                  <td>{a.entity_id || a.entity || '—'}</td>
                  <td className="muted small mono">{a.details ? JSON.stringify(a.details).slice(0, 140) : ''}</td>
                  <td className="muted small">{a.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data?.length === 100 && <div className="pager"><button onClick={() => setBefore(all[all.length - 1].id)}>Load older</button></div>}
    </>
  );
}

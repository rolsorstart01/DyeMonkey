import { useState } from 'react';
import { api, inr, ago } from '../api.js';
import { Empty, Link, Pill, useLoad } from '../ui.jsx';

function RevenueChart({ series }) {
  const [hover, setHover] = useState(null);
  const W = 720;
  const H = 200;
  const max = Math.max(1, ...series.map((d) => d.revenue));
  const bw = W / series.length;
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label="Revenue by day" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="dmbar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#C4699C" />
            <stop offset="1" stopColor="#9173BE" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <line key={t} x1="0" x2={W} y1={H - (t / max) * H} y2={H - (t / max) * H} className="gridline" />
        ))}
        {series.map((d, i) => {
          const h = (d.revenue / max) * H;
          return (
            <g key={d.date} onMouseEnter={() => setHover(i)}>
              <rect x={i * bw} y="0" width={bw} height={H} fill="transparent" />
              <rect x={i * bw + bw * 0.18} y={H - h} width={bw * 0.64} height={Math.max(h, d.revenue ? 2 : 0)} rx="1" fill={hover === i ? '#1B1A18' : 'url(#dmbar)'} />
            </g>
          );
        })}
        {series.map((d, i) =>
          i % Math.ceil(series.length / 7) === 0 ? (
            <text key={d.date} x={i * bw + bw / 2} y={H + 17} textAnchor="middle" className="axis">
              {new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </text>
          ) : null
        )}
      </svg>
      <div className="chart-tip">
        {hover != null ? (
          <>
            <strong>{new Date(series[hover].date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</strong>
            {inr(series[hover].revenue)} · {series[hover].orders} order{series[hover].orders === 1 ? '' : 's'}
          </>
        ) : (
          <span className="muted">Hover a day for details · scale up to {inr(max)}</span>
        )}
      </div>
    </div>
  );
}

const Delta = ({ now, before }) => {
  if (!before) return null;
  const pct = Math.round(((now - before) / before) * 100);
  return <span className={`delta ${pct >= 0 ? 'up' : 'down'}`}>{pct >= 0 ? '▲' : '▼'} {Math.abs(pct)}% vs previous</span>;
};

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const { data, error, loading } = useLoad(() => api(`/overview?days=${days}`), [days]);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}</h1>
        </div>
        <div className="seg" role="group" aria-label="Date range">
          {[7, 30, 90, 365].map((d) => (
            <button key={d} className={days === d ? 'on' : ''} onClick={() => setDays(d)}>{d === 365 ? '1 year' : `${d} days`}</button>
          ))}
        </div>
      </div>
      {error && <p className="err">{error}</p>}
      {loading && !data && <p className="muted">Loading…</p>}
      {data?.empty && <Empty title="No data yet">Connect Supabase to start saving orders.</Empty>}
      {data && !data.empty && (
        <>
          <div className="queue">
            <Link to="/admin/orders?status=paid" className="q-card butter"><strong>{data.toPack}</strong><span>to pack</span></Link>
            <Link to="/admin/orders?status=packed" className="q-card lilac"><strong>{data.toShip}</strong><span>packed, to ship</span></Link>
            <Link to="/admin/orders?status=open&priority=1" className="q-card rose"><strong>{data.priority}</strong><span>priority</span></Link>
            <Link to="/admin/orders?status=open" className="q-card sky"><strong>{data.late}</strong><span>waiting 2+ days</span></Link>
          </div>

          <div className="kpis">
            <div className="kpi"><span>Revenue</span><strong>{inr(data.revenue)}</strong><Delta now={data.revenue} before={data.prevRevenue} /></div>
            <div className="kpi"><span>Orders</span><strong>{data.orders}</strong></div>
            <div className="kpi"><span>Average order</span><strong>{inr(data.aov)}</strong></div>
            <div className="kpi"><span>Customers</span><strong>{data.customers}</strong><small>{data.repeatRate}% came back</small></div>
            <div className="kpi"><span>Discounts given</span><strong>{inr(data.discounts)}</strong></div>
            <div className="kpi"><span>Abandoned checkouts</span><strong>{data.abandoned.count}</strong><small>{inr(data.abandoned.value)} not paid</small></div>
          </div>

          <section className="apanel">
            <h2>Revenue, last {data.days} days</h2>
            <RevenueChart series={data.series} />
          </section>

          <div className="two">
            <section className="apanel">
              <h2>Best sellers</h2>
              {data.top.length ? (
                <ul className="rank">
                  {data.top.map((p) => (
                    <li key={p.id}>
                      <img src={p.image} alt="" />
                      <span>{p.name}<small>{p.units} sold</small></span>
                      <strong>{inr(p.revenue)}</strong>
                    </li>
                  ))}
                </ul>
              ) : <p className="muted">No sales in this period yet.</p>}
            </section>
            <section className="apanel">
              <h2>Running low</h2>
              {data.lowStock.length ? (
                <ul className="rank">
                  {data.lowStock.map((p) => (
                    <li key={p.id}>
                      <img src={p.image} alt="" />
                      <span>{p.name}<small>{p.id}</small></span>
                      <strong className={p.stock === 0 ? 'neg' : ''}>{p.stock === 0 ? 'Sold out' : `${p.stock} left`}</strong>
                    </li>
                  ))}
                </ul>
              ) : <p className="muted">Nothing is low. Set stock levels in <Link to="/admin/inventory">Inventory</Link> to get alerts.</p>}
            </section>
          </div>

          <section className="apanel">
            <div className="apanel-head"><h2>Latest orders</h2><Link to="/admin/orders" className="link">All orders →</Link></div>
            {data.recent.length ? (
              <table className="table">
                <tbody>
                  {data.recent.map((o) => (
                    <tr key={o.id}>
                      <td><Link to={`/admin/orders/${o.id}`}>{o.order_number}</Link>{o.priority && <span className="flag">★</span>}</td>
                      <td>{o.customer_name}</td>
                      <td><Pill status={o.status} /></td>
                      <td className="num">{inr(o.total)}</td>
                      <td className="muted">{ago(o.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="muted">No orders yet. They appear here as soon as someone pays.</p>}
          </section>
        </>
      )}
    </>
  );
}

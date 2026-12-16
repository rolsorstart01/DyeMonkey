import { useRef, useState } from 'react';
import { categories } from '../data/products.js';
import { useCatalog } from '../catalog.jsx';
import { formatINR, useCart } from '../cart.jsx';
import { Doodle } from './Doodles.jsx';

function Card({ p }) {
  const { add, items } = useCart();
  const inBag = items.some((i) => i.id === p.id);
  return (
    <article className="card">
      <div className="photo"><img src={p.image} alt={`${p.name} — ${p.desc}`} loading="lazy" /></div>
      <h3>{p.name}</h3>
      <p>{p.desc}</p>
      {p.price != null ? (
        <>
          <span className="price">
            {p.compareAt > p.price && <s className="was">{formatINR(p.compareAt)}</s>} {formatINR(p.price)}
          </span>
          {p.stock != null && p.stock > 0 && p.stock <= (p.low ?? 2) && <span className="stock-note">Only {p.stock} left</span>}
          {p.stock === 0 ? (
            <button className="add-btn" disabled>Sold out</button>
          ) : (
            <button className="add-btn" onClick={() => add(p.id)}>{inBag ? 'Add another' : 'Add to bag'}</button>
          )}
        </>
      ) : (
        <>
          <span className="price tbc">Price on request</span>
          <a className="add-btn" href="https://www.instagram.com/dye_monkey" target="_blank" rel="noopener">Enquire on Instagram</a>
        </>
      )}
    </article>
  );
}

export default function Collection() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);

  const select = (i) => {
    setActive(i);
    tabRefs.current[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  const onKey = (e, i) => {
    const n = categories.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = e.key === 'ArrowRight' ? (i + 1) % n : (i - 1 + n) % n;
      select(next);
      tabRefs.current[next]?.focus();
    }
  };
  const cat = categories[active];
  const { list } = useCatalog();

  return (
    <section id="collection">
      <div className="wrap">
        <div className="sec-head">
          <Doodle kind="star" className="d-star3" />
          <Doodle kind="aster" className="d-aster" />
          <span className="eyebrow">The Collection</span>
          <h2>Everything We Make</h2>
          <svg className="squiggle-under" viewBox="0 0 120 16" aria-hidden="true" stroke="#C4699C"><use href="#g-squig" /></svg>
          <p className="lede">Dyed entirely by hand, so no two pieces are ever the same.</p>
        </div>
        <div className="tabs" role="tablist" aria-label="Product categories">
          {categories.map((c, i) => (
            <button
              key={c.slug}
              ref={(el) => (tabRefs.current[i] = el)}
              className="tab"
              role="tab"
              id={`t-${c.slug}`}
              aria-selected={i === active}
              aria-controls={`p-${c.slug}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="panel active" key={cat.slug} id={`p-${cat.slug}`} role="tabpanel" aria-labelledby={`t-${cat.slug}`}>
          <div className="grid">
            {list.filter((p) => p.category === cat.slug).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).map((p) => <Card key={p.id} p={p} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

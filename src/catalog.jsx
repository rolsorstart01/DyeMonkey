// Applies the admin's changes (price, stock, hidden) on top of src/data/products.js.
// If the server or Supabase is unreachable the shop simply shows the catalogue as is.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products } from './data/products.js';

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [data, setData] = useState({ overrides: {}, shipping: { flatFee: 0, freeAbove: 0 } });

  useEffect(() => {
    let alive = true;
    fetch('/api/catalog')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && setData(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo(() => {
    const list = products.map((p) => {
      const o = data.overrides[p.id];
      return o ? { ...p, price: o.price, compareAt: o.compareAt, stock: o.stock, low: o.low, hidden: o.hidden, featured: o.featured } : p;
    });
    const byId = Object.fromEntries(list.map((p) => [p.id, p]));
    return { list: list.filter((p) => !p.hidden), byId, shipping: data.shipping };
  }, [data]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
export const buyable = (p) => p && !p.hidden && p.price != null && p.stock !== 0;

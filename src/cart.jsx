import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { productById } from './data/products.js';
import { buyable, useCatalog } from './catalog.jsx';

const CartContext = createContext(null);
const STORAGE_KEY = 'dye-monkey-bag';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      return saved.filter((i) => productById[i.id]?.price != null);
    } catch {
      return [];
    }
  });
  const [open, setOpen] = useState(false);
  const { byId } = useCatalog();

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(items)), [items]);

  const value = useMemo(() => {
    const cap = (id) => Math.min(10, byId[id]?.stock ?? 10);
    const lines = items.filter((i) => buyable(byId[i.id])).map((i) => ({ ...byId[i.id], qty: i.qty }));
    return {
      lines,
      cap,
      // only what can still be bought (admin may have hidden or sold out a piece)
      items: items.filter((i) => buyable(byId[i.id])),
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.price * l.qty, 0),
      open,
      setOpen,
      add(id) {
        setItems((cur) => {
          const found = cur.find((i) => i.id === id);
          if (found) return cur.map((i) => (i.id === id ? { ...i, qty: Math.min(cap(id), i.qty + 1) } : i));
          return [...cur, { id, qty: 1 }];
        });
        setOpen(true);
      },
      setQty(id, qty) {
        setItems((cur) =>
          qty <= 0 ? cur.filter((i) => i.id !== id) : cur.map((i) => (i.id === id ? { ...i, qty: Math.min(cap(id), qty) } : i))
        );
      },
      remove(id) {
        setItems((cur) => cur.filter((i) => i.id !== id));
      },
      clear() {
        setItems([]);
      },
    };
  }, [items, open, byId]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);

export const formatINR = (n) => '₹' + n.toLocaleString('en-IN');

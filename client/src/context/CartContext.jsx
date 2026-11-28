import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { storage } from '../lib/api.js';

const CartContext = createContext(null);

const uid = () => Math.random().toString(36).slice(2, 10);

/**
 * Item eveniment:  { id, type:'event', slug, title, tierId, tierName, unitPrice, qty, date?, start, end, palette }
 * Item promenadă:  { id, type:'promenada', ticket:'pick'|'any', persons, dates?, days, unitPrice, title, tierName }
 * Prețurile din client sunt orientative — serverul recalculează totul la checkout.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => storage.get('nb_cart', []));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  useEffect(() => storage.set('nb_cart', items), [items]);

  const notify = useCallback((message, tone = 'ok') => {
    clearTimeout(toastTimer.current);
    setToast({ message, tone, id: uid() });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const add = useCallback(
    (item, { open = true } = {}) => {
      setItems((prev) => {
        // același eveniment + categorie + zi => crește cantitatea
        if (item.type === 'event') {
          const same = prev.find((p) => p.type === 'event' && p.slug === item.slug && p.tierId === item.tierId && (p.date || null) === (item.date || null));
          if (same) return prev.map((p) => (p === same ? { ...p, qty: Math.min(10, p.qty + item.qty) } : p));
        }
        return [...prev, { ...item, id: uid() }];
      });
      if (open) setDrawerOpen(true);
      notify('Adăugat în coș');
    },
    [notify]
  );

  const updateQty = useCallback((id, qty) => {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, qty: Math.max(1, Math.min(10, qty)) } : p)));
  }, []);

  const remove = useCallback((id) => setItems((prev) => prev.filter((p) => p.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const lineTotal = (i) => (i.type === 'promenada' ? i.unitPrice * i.persons * i.days : i.unitPrice * i.qty);
    return {
      items,
      add,
      remove,
      clear,
      updateQty,
      lineTotal,
      count: items.reduce((s, i) => s + (i.type === 'promenada' ? i.persons : i.qty), 0),
      subtotal: items.reduce((s, i) => s + lineTotal(i), 0),
      drawerOpen,
      setDrawerOpen,
      toast,
      notify,
      // format pentru API
      payload: items.map((i) =>
        i.type === 'promenada'
          ? { type: 'promenada', ticket: i.ticket, persons: i.persons, dates: i.dates, days: i.days }
          : { type: 'event', slug: i.slug, tierId: i.tierId, qty: i.qty, date: i.date }
      ),
    };
  }, [items, add, remove, clear, updateQty, drawerOpen, toast, notify]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);

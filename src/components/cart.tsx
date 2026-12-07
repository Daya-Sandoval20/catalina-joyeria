"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  material: string;
  category: string;
  image?: string;
  maxQty: number;
  quantity: number;
};

type Ctx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "cj_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  const value = useMemo<Ctx>(
    () => ({
      items,
      open,
      setOpen,
      count: items.reduce((a, i) => a + i.quantity, 0),
      subtotal: items.reduce((a, i) => a + i.quantity * i.price, 0),
      add: (item, qty = 1) => {
        setItems((prev) => {
          const found = prev.find((p) => p.productId === item.productId);
          if (found)
            return prev.map((p) =>
              p.productId === item.productId ? { ...p, quantity: Math.min(p.quantity + qty, item.maxQty) } : p,
            );
          return [...prev, { ...item, quantity: Math.min(qty, item.maxQty) }];
        });
        setOpen(true);
      },
      setQty: (id, qty) =>
        setItems((prev) =>
          prev.map((p) => (p.productId === id ? { ...p, quantity: Math.max(1, Math.min(qty, p.maxQty)) } : p)),
        ),
      remove: (id) => setItems((prev) => prev.filter((p) => p.productId !== id)),
      clear: () => setItems([]),
    }),
    [items, open],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}

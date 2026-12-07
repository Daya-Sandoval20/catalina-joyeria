"use client";

import { useState, useTransition } from "react";
import { Minus, Plus } from "lucide-react";
import { quickStock } from "../actions";

type S = "DISPONIBLE" | "A_PEDIDO" | "VENDIDO";

export default function StockControl({ id, status, stock }: { id: string; status: S; stock: number }) {
  const [st, setSt] = useState<S>(status);
  const [n, setN] = useState(stock);
  const [pending, start] = useTransition();

  const save = (s: S, q: number) => {
    const finalStatus: S = s === "DISPONIBLE" && q === 0 ? "VENDIDO" : s === "VENDIDO" && q > 0 && st === "VENDIDO" ? "DISPONIBLE" : s;
    setSt(finalStatus);
    setN(q);
    start(() => quickStock(id, finalStatus, q));
  };

  const color = st === "DISPONIBLE" ? "text-success" : st === "A_PEDIDO" ? "text-gold-dark" : "text-stone";

  return (
    <div className={`flex items-center gap-2 ${pending ? "opacity-50" : ""}`}>
      <div className="border-sand flex items-center rounded-full border bg-white">
        <button className="p-1.5" onClick={() => save(st, Math.max(0, n - 1))} aria-label="Restar stock"><Minus className="size-3.5" /></button>
        <span className="w-7 text-center font-semibold">{n}</span>
        <button className="p-1.5" onClick={() => save(st, n + 1)} aria-label="Sumar stock"><Plus className="size-3.5" /></button>
      </div>
      <select value={st} onChange={(e) => save(e.target.value as S, n)} className={`border-sand rounded-full border bg-white px-2 py-1.5 text-xs font-semibold ${color}`}>
        <option value="DISPONIBLE">En stock</option>
        <option value="A_PEDIDO">A pedido</option>
        <option value="VENDIDO">Vendido</option>
      </select>
    </div>
  );
}

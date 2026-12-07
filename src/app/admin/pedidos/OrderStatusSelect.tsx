"use client";

import { useState, useTransition } from "react";
import { ORDER_STATUS_LABEL } from "@/lib/format";
import { setOrderStatus } from "../actions";

type S = Parameters<typeof setOrderStatus>[1];
const COLORS: Record<string, string> = {
  PENDIENTE: "text-gold-dark",
  PAGADO: "text-success",
  EN_PREPARACION: "text-ink",
  ENVIADO: "text-[#2f5d8a]",
  ENTREGADO: "text-stone",
  CANCELADO: "text-danger",
};

export default function OrderStatusSelect({ id, status }: { id: string; status: S }) {
  const [v, setV] = useState<S>(status);
  const [pending, start] = useTransition();
  return (
    <select
      value={v}
      disabled={pending}
      onChange={(e) => {
        const s = e.target.value as S;
        setV(s);
        start(() => setOrderStatus(id, s));
      }}
      className={`border-sand rounded-full border bg-white px-3 py-1.5 text-xs font-semibold ${COLORS[v]} ${pending ? "opacity-50" : ""}`}
    >
      {Object.entries(ORDER_STATUS_LABEL).map(([k, l]) => (
        <option key={k} value={k}>{l}</option>
      ))}
    </select>
  );
}

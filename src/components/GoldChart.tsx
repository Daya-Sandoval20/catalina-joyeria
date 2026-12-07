"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Point = { date: string; v18: number; v24: number };

export default function GoldChart({ data, compact = false }: { data: Point[]; compact?: boolean }) {
  const [range, setRange] = useState(compact ? 30 : 90);
  const [karat, setKarat] = useState<"v18" | "v24">("v18");
  const shown = useMemo(() => data.slice(-range), [data, range]);
  const values = shown.map((d) => d[karat]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.2 || 1;

  if (data.length < 2)
    return <p className="text-stone py-10 text-center text-sm">Aún no hay suficiente historial para mostrar el gráfico.</p>;

  return (
    <div>
      {!compact && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="bg-cream flex rounded-full p-1 text-sm">
            {(["v18", "v24"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setKarat(k)}
                className={`rounded-full px-4 py-1.5 ${karat === k ? "bg-white font-semibold shadow-sm" : "text-stone"}`}
              >
                {k === "v18" ? "Oro 18k" : "Oro 24k"}
              </button>
            ))}
          </div>
          <div className="bg-cream flex rounded-full p-1 text-sm">
            {[7, 30, 90].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-full px-3 py-1.5 ${range === r ? "bg-white font-semibold shadow-sm" : "text-stone"}`}
              >
                {r} días
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={compact ? "h-28" : "h-72"}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={shown} margin={{ top: 4, right: 4, left: compact ? 4 : 0, bottom: 0 }}>
            <defs>
              <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c99a3c" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#c99a3c" stopOpacity={0} />
              </linearGradient>
            </defs>
            {!compact && <CartesianGrid stroke="#e2d5c1" strokeDasharray="3 3" vertical={false} />}
            <XAxis dataKey="date" hide={compact} tick={{ fontSize: 11, fill: "#6b625a" }} tickLine={false} axisLine={false} minTickGap={30} />
            <YAxis
              hide={compact}
              domain={[min - pad, max + pad]}
              tick={{ fontSize: 11, fill: "#6b625a" }}
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={(v) => `S/ ${Math.round(v)}`}
            />
            <Tooltip
              formatter={(v) => [`S/ ${Number(v).toFixed(2)} por gramo`, karat === "v18" ? "Oro 18k" : "Oro 24k"]}
              contentStyle={{ borderRadius: 12, border: "1px solid #e2d5c1", fontSize: 12 }}
            />
            <Area type="monotone" dataKey={karat} stroke="#a07425" strokeWidth={2} fill="url(#goldFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function SalesChart({ data }: { data: { mes: string; ventas: number; ganancia: number }[] }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={4}>
          <CartesianGrid stroke="#e2d5c1" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="mes" tick={{ fontSize: 12, fill: "#6b625a" }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#6b625a" }} tickLine={false} axisLine={false} width={60} tickFormatter={(v) => `S/ ${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`} />
          <Tooltip
            formatter={(v, n) => [`S/ ${Number(v).toLocaleString("es-PE", { minimumFractionDigits: 2 })}`, n === "ventas" ? "Ventas" : "Ganancia"]}
            contentStyle={{ borderRadius: 12, border: "1px solid #e2d5c1", fontSize: 12 }}
            cursor={{ fill: "#efe7da" }}
          />
          <Legend formatter={(v) => (v === "ventas" ? "Ventas" : "Ganancia")} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="ventas" fill="#1d1a17" radius={[6, 6, 0, 0]} maxBarSize={36} />
          <Bar dataKey="ganancia" fill="#c99a3c" radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

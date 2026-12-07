import Link from "next/link";
import { TrendingDown, TrendingUp } from "lucide-react";
import { getGoldHistory } from "@/lib/gold";
import { fecha } from "@/lib/format";
import GoldChart from "./GoldChart";

export async function goldChartData(days = 90) {
  const h = await getGoldHistory(days);
  // un punto por día (el último registrado ese día)
  const byDay = new Map<string, (typeof h.rows)[number]>();
  for (const r of h.rows) byDay.set(r.date.toISOString().slice(0, 10), r);
  const data = [...byDay.values()].map((r) => ({
    date: new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short" }).format(r.date),
    v18: r.penPerGram18k,
    v24: r.penPerGram24k,
  }));
  const days_ = [...byDay.values()];
  const latest = h.latest;
  const prevDay = days_.length > 1 ? days_.at(-2) : undefined;
  const change = latest && prevDay ? ((latest.penPerGram18k - prevDay.penPerGram18k) / prevDay.penPerGram18k) * 100 : 0;
  return { data, latest, change };
}

export default async function GoldTicker() {
  const { data, latest, change } = await goldChartData(30);
  if (!latest) return null;
  const up = change >= 0;
  return (
    <Link
      href="/precio-del-oro"
      className="card group grid items-center gap-4 p-6 transition hover:shadow-lg sm:grid-cols-[1fr_1.2fr]"
    >
      <div>
        <p className="eyebrow">Precio del oro hoy</p>
        <p className="font-display mt-2 text-5xl">
          S/ {latest.penPerGram18k.toFixed(2)}
          <span className="text-stone ml-2 font-sans text-sm">/ g · 18k</span>
        </p>
        <p className={`mt-2 inline-flex items-center gap-1 text-sm font-semibold ${up ? "text-success" : "text-danger"}`}>
          {up ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
          {up ? "Subió" : "Bajó"} {Math.abs(change).toFixed(2)}% desde ayer
        </p>
        <p className="text-stone mt-1 text-xs">
          24k: S/ {latest.penPerGram24k.toFixed(2)} / g · Actualizado {fecha(latest.date)}
        </p>
      </div>
      <div>
        <GoldChart data={data} compact />
        <p className="text-gold-dark mt-2 text-right text-xs font-semibold group-hover:underline">Ver historial completo →</p>
      </div>
    </Link>
  );
}

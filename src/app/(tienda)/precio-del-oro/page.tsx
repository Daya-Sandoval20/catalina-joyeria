import type { Metadata } from "next";
import { TrendingDown, TrendingUp } from "lucide-react";
import GoldChart from "@/components/GoldChart";
import { goldChartData } from "@/components/GoldTicker";
import { getSettings } from "@/lib/settings";
import { fecha, waLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Precio del oro hoy en soles",
  description: "Precio referencial del gramo de oro 18k y 24k en soles, actualizado cada día, con historial.",
};
export const dynamic = "force-dynamic";

export default async function PrecioOroPage() {
  const [{ data, latest, change }, s] = await Promise.all([goldChartData(90), getSettings()]);
  const first = data[0];
  const change90 = latest && first ? ((latest.penPerGram18k - first.v18) / first.v18) * 100 : 0;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <p className="eyebrow">Mercado del oro</p>
      <h1 className="font-display mt-3 text-5xl sm:text-6xl">Precio del oro hoy</h1>
      {!latest ? (
        <p className="text-stone mt-6">Aún no hay precios registrados.</p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="card p-6">
              <p className="text-stone text-sm">Oro 18k · por gramo</p>
              <p className="font-display mt-1 text-5xl">S/ {latest.penPerGram18k.toFixed(2)}</p>
              <p className={`mt-1 flex items-center gap-1 text-sm font-semibold ${change >= 0 ? "text-success" : "text-danger"}`}>
                {change >= 0 ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
                {change >= 0 ? "+" : ""}{change.toFixed(2)}% hoy
              </p>
            </div>
            <div className="card p-6">
              <p className="text-stone text-sm">Oro 24k · por gramo</p>
              <p className="font-display mt-1 text-5xl">S/ {latest.penPerGram24k.toFixed(2)}</p>
              <p className="text-stone mt-1 text-sm">US$ {latest.usdPerOunce.toFixed(0)} la onza</p>
            </div>
            <div className="card p-6">
              <p className="text-stone text-sm">Últimos 90 días</p>
              <p className={`font-display mt-1 text-5xl ${change90 >= 0 ? "text-success" : "text-danger"}`}>
                {change90 >= 0 ? "+" : ""}{change90.toFixed(1)}%
              </p>
              <p className="text-stone mt-1 text-sm">Tipo de cambio: S/ {latest.usdToPen.toFixed(3)}</p>
            </div>
          </div>
          <div className="card mt-6 p-6">
            <GoldChart data={data} />
          </div>
          <p className="text-stone mt-4 text-sm">
            Actualizado el {fecha(latest.date)}. {s.gold_markup_note}
          </p>
        </>
      )}
      <div className="bg-cream mt-10 rounded-3xl p-8">
        <h2 className="font-display text-3xl">¿Por qué varía el precio de una joya de oro?</h2>
        <p className="text-stone mt-3">
          El oro se cotiza en dólares por onza en el mercado internacional y cambia todos los días. Una joya de 18k contiene
          75% de oro puro; a eso se suma el diseño, la mano de obra y el acabado. Por eso, si el oro sube mucho, algunas piezas
          pueden actualizar su precio. ¿Quieres una cotización al precio de hoy?
        </p>
        <a href={waLink(s.whatsapp, "¡Hola! Quisiera cotizar una joya de oro al precio de hoy.")} target="_blank" rel="noopener" className="btn btn-wa mt-5">
          <WhatsAppIcon /> Cotizar al precio de hoy
        </a>
      </div>
    </div>
  );
}

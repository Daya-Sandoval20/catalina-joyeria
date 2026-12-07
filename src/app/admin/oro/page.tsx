import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import GoldChart from "@/components/GoldChart";
import { goldChartData } from "@/components/GoldTicker";
import { fecha } from "@/lib/format";
import GoldForms from "./GoldForms";

export default async function AdminOro() {
  const [{ data, latest }, rows] = await Promise.all([
    goldChartData(90),
    db.select().from(schema.goldPrices).orderBy(desc(schema.goldPrices.date)).limit(15),
  ]);
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-4xl">Precio del oro</h1>
        <p className="text-stone text-sm">
          Se actualiza solo cada día (cron). También puedes actualizarlo ahora o ingresarlo a mano. Es lo que ven los clientes en la tienda.
        </p>
      </div>
      <GoldForms usd={latest?.usdPerOunce} fx={latest?.usdToPen} />
      <section className="card p-6">
        <GoldChart data={data} />
      </section>
      <section className="card overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="text-stone border-sand border-b text-left text-xs">
            <tr><th className="p-3">Fecha</th><th className="p-3">US$ / onza</th><th className="p-3">Tipo de cambio</th><th className="p-3">S/ g 24k</th><th className="p-3">S/ g 18k</th><th className="p-3">Fuente</th></tr>
          </thead>
          <tbody className="divide-sand divide-y">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="p-3">{fecha(r.date)}</td>
                <td className="p-3">{r.usdPerOunce.toFixed(2)}</td>
                <td className="p-3">{r.usdToPen.toFixed(3)}</td>
                <td className="p-3">{r.penPerGram24k.toFixed(2)}</td>
                <td className="p-3 font-semibold">{r.penPerGram18k.toFixed(2)}</td>
                <td className="text-stone p-3 text-xs">{r.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

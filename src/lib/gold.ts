import { desc, gte } from "drizzle-orm";
import { db, schema } from "@/db";

const GRAMS_PER_TROY_OUNCE = 31.1034768;
const PURITY_18K = 0.75;

export function computeGrams(usdPerOunce: number, usdToPen: number) {
  const penPerGram24k = (usdPerOunce * usdToPen) / GRAMS_PER_TROY_OUNCE;
  return {
    penPerGram24k: round(penPerGram24k),
    penPerGram18k: round(penPerGram24k * PURITY_18K),
  };
}
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Consulta el precio internacional del oro (USD/onza) y el tipo de cambio USD→PEN.
 * Fuentes gratuitas sin clave; se pueden cambiar por variables de entorno.
 */
export async function fetchLiveGold() {
  const goldUrl = process.env.GOLD_API_URL || "https://api.gold-api.com/price/XAU";
  const fxUrl = process.env.FX_API_URL || "https://open.er-api.com/v6/latest/USD";
  const [g, fx] = await Promise.all([
    fetch(goldUrl, { cache: "no-store" }).then((r) => r.json()),
    fetch(fxUrl, { cache: "no-store" }).then((r) => r.json()),
  ]);
  const usdPerOunce = Number(g.price ?? g.rate ?? g.usd);
  const usdToPen = Number(fx?.rates?.PEN);
  if (!usdPerOunce || !usdToPen) throw new Error("Respuesta inválida de la API de precios");
  return { usdPerOunce, usdToPen, ...computeGrams(usdPerOunce, usdToPen) };
}

export async function saveGoldPrice(usdPerOunce: number, usdToPen: number, source: "api" | "manual") {
  const g = computeGrams(usdPerOunce, usdToPen);
  const [row] = await db
    .insert(schema.goldPrices)
    .values({ usdPerOunce, usdToPen, ...g, source })
    .returning();
  return row;
}

export async function getGoldHistory(days = 90) {
  try {
    const since = new Date(Date.now() - days * 86400_000);
    const rows = await db
      .select()
      .from(schema.goldPrices)
      .where(gte(schema.goldPrices.date, since))
      .orderBy(schema.goldPrices.date);
    const latest = rows.at(-1) ?? (await db.select().from(schema.goldPrices).orderBy(desc(schema.goldPrices.date)).limit(1))[0];
    const prev = rows.length > 1 ? rows.at(-2) : undefined;
    const weekAgo = rows.find((r) => r.date.getTime() >= Date.now() - 8 * 86400_000);
    return { rows, latest, prev, weekAgo };
  } catch {
    return { rows: [], latest: undefined, prev: undefined, weekAgo: undefined };
  }
}

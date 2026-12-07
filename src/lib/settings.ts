import { db, schema } from "@/db";

export const DEFAULT_SETTINGS = {
  whatsapp: "51999999999",
  instagram: "https://instagram.com/catalinajoyeria",
  facebook: "https://facebook.com/catalinajoyeria",
  tiktok: "",
  email: "hola@catalinajoyeria.pe",
  shipping_lima: "10",
  shipping_provincia: "18",
  shipping_lima_text: "Entrega en 24–48 h en Lima Metropolitana. Gratis desde S/ 300.",
  shipping_provincia_text: "Envío por Olva Courier o Shalom, 2–5 días hábiles, con código de seguimiento.",
  free_shipping_from: "300",
  gold_markup_note: "Precio referencial del mercado internacional. El precio final de cada joya incluye diseño y mano de obra.",
} as const;

export type SettingKey = keyof typeof DEFAULT_SETTINGS;
export type Settings = Record<SettingKey, string>;

export async function getSettings(): Promise<Settings> {
  try {
    const rows = await db.select().from(schema.settings);
    const out = { ...DEFAULT_SETTINGS } as Settings;
    for (const r of rows) if (r.key in out) out[r.key as SettingKey] = r.value;
    return out;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function shippingCost(method: string, subtotal: number, s: Settings) {
  if (method === "RECOJO") return 0;
  if (method === "DELIVERY_LIMA") {
    const free = Number(s.free_shipping_from || 0);
    return free > 0 && subtotal >= free ? 0 : Number(s.shipping_lima);
  }
  return Number(s.shipping_provincia);
}

import type { MetadataRoute } from "next";
import { db, schema } from "@/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const statics = ["", "/catalogo", "/encargos", "/envios", "/materiales", "/nosotros", "/precio-del-oro"].map((p) => ({
    url: `${site}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  let products: MetadataRoute.Sitemap = [];
  try {
    const rows = await db.select({ slug: schema.products.slug, updatedAt: schema.products.updatedAt }).from(schema.products);
    products = rows.map((r) => ({ url: `${site}/producto/${r.slug}`, lastModified: r.updatedAt, priority: 0.8 }));
  } catch {}
  return [...statics, ...products];
}

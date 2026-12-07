"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { fetchLiveGold, saveGoldPrice } from "@/lib/gold";
import { markOrderPaid } from "@/lib/orders";
import { DEFAULT_SETTINGS } from "@/lib/settings";

export type AdminState = { ok?: boolean; error?: string; message?: string } | undefined;

/* ---------- Productos ---------- */
const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Nombre muy corto"),
  description: z.string().trim().min(5, "Agrega una descripción"),
  category: z.string().min(1),
  material: z.string().min(1),
  collectionId: z.string().min(1, "Elige una colección"),
  price: z.coerce.number().positive("Precio inválido"),
  cost: z.coerce.number().min(0).default(0),
  stock: z.coerce.number().int().min(0),
  status: z.enum(["DISPONIBLE", "A_PEDIDO", "VENDIDO"]),
  weightGrams: z.coerce.number().min(0).optional().or(z.literal("")),
  featured: z.string().optional(),
  images: z.string().optional(),
});

export async function saveProduct(_: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const parsed = productSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const values = {
    name: d.name,
    description: d.description,
    category: d.category,
    material: d.material,
    karat: d.material.includes("18k") ? 18 : null,
    collectionId: d.collectionId,
    price: d.price,
    cost: d.cost,
    stock: d.stock,
    // Si marcan DISPONIBLE pero no hay stock, se muestra como VENDIDO
    status: d.status === "DISPONIBLE" && d.stock === 0 ? ("VENDIDO" as const) : d.status,
    weightGrams: d.weightGrams === "" || d.weightGrams === undefined ? null : Number(d.weightGrams),
    featured: d.featured === "on",
    images: (d.images ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    updatedAt: new Date(),
  };
  if (d.id) {
    await db.update(schema.products).set(values).where(eq(schema.products.id, d.id));
  } else {
    let slug = slugify(d.name);
    const exists = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.slug, slug));
    if (exists.length) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    await db.insert(schema.products).values({ ...values, slug });
  }
  revalidatePath("/", "layout");
  redirect("/admin/productos?ok=1");
}

export async function quickStock(id: string, status: "DISPONIBLE" | "A_PEDIDO" | "VENDIDO", stock: number) {
  await requireAdmin();
  await db.update(schema.products).set({ status, stock: Math.max(0, stock), updatedAt: new Date() }).where(eq(schema.products.id, id));
  revalidatePath("/", "layout");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  const used = await db.select({ id: schema.orderItems.id }).from(schema.orderItems).where(eq(schema.orderItems.productId, id)).limit(1);
  if (used.length) {
    // tiene ventas: no se borra para no perder historial, se marca vendido
    await db.update(schema.products).set({ status: "VENDIDO", stock: 0 }).where(eq(schema.products.id, id));
  } else {
    await db.delete(schema.products).where(eq(schema.products.id, id));
  }
  revalidatePath("/", "layout");
  redirect("/admin/productos");
}

/* ---------- Pedidos ---------- */
const STATUSES = ["PENDIENTE", "PAGADO", "EN_PREPARACION", "ENVIADO", "ENTREGADO", "CANCELADO"] as const;

export async function setOrderStatus(id: string, status: (typeof STATUSES)[number]) {
  await requireAdmin();
  if (!STATUSES.includes(status)) return;
  if (status !== "PENDIENTE" && status !== "CANCELADO") {
    // cualquier estado posterior al pago implica que ya se pagó → descuenta stock una sola vez
    await markOrderPaid(id);
  }
  await db.update(schema.orders).set({ status }).where(eq(schema.orders.id, id));
  revalidatePath("/admin", "layout");
}

/* ---------- Reseñas ---------- */
export async function approveReview(id: string, approved: boolean) {
  await requireAdmin();
  await db.update(schema.reviews).set({ approved }).where(eq(schema.reviews.id, id));
  revalidatePath("/", "layout");
}
export async function deleteReview(id: string) {
  await requireAdmin();
  await db.delete(schema.reviews).where(eq(schema.reviews.id, id));
  revalidatePath("/", "layout");
}

/* ---------- Encargos ---------- */
export async function updateRequest(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status")) as "NUEVO";
  const adminNotes = String(fd.get("adminNotes") ?? "");
  await db.update(schema.customRequests).set({ status, adminNotes }).where(eq(schema.customRequests.id, id));
  revalidatePath("/admin/encargos");
}

/* ---------- Oro ---------- */
export async function refreshGoldFromApi(): Promise<AdminState> {
  await requireAdmin();
  try {
    const g = await fetchLiveGold();
    await saveGoldPrice(g.usdPerOunce, g.usdToPen, "api");
    revalidatePath("/", "layout");
    return { ok: true, message: `Actualizado: S/ ${g.penPerGram18k.toFixed(2)} por gramo de 18k` };
  } catch (e) {
    return { error: `No se pudo consultar la API (${(e as Error).message}). Ingresa el precio manualmente.` };
  }
}

export async function saveGoldManual(_: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const usd = Number(fd.get("usdPerOunce"));
  const fx = Number(fd.get("usdToPen"));
  if (!(usd > 0) || !(fx > 0)) return { error: "Ingresa valores válidos" };
  const row = await saveGoldPrice(usd, fx, "manual");
  revalidatePath("/", "layout");
  return { ok: true, message: `Guardado: S/ ${row.penPerGram18k.toFixed(2)} por gramo de 18k` };
}

/* ---------- Ajustes ---------- */
export async function saveSettings(_: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const v = fd.get(key);
    if (v === null) continue;
    const value = key === "whatsapp" ? String(v).replace(/\D/g, "") : String(v).trim();
    await db.insert(schema.settings).values({ key, value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Ajustes guardados" };
}

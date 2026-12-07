import { NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getSession } from "@/lib/auth";
import { getSettings, shippingCost } from "@/lib/settings";
import { createPreference, mpEnabled } from "@/lib/mercadopago";
import { nextOrderCode } from "@/lib/orders";

const body = z.object({
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(20) })).min(1),
  customerName: z.string().trim().min(2, "Escribe tu nombre"),
  customerEmail: z.string().trim().email("Correo inválido"),
  customerPhone: z.string().trim().min(6, "Celular inválido"),
  shippingMethod: z.enum(["DELIVERY_LIMA", "ENVIO_PROVINCIA", "RECOJO"]),
  address: z.string().trim().optional(),
  district: z.string().trim().optional(),
  city: z.string().trim().optional(),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["MERCADO_PAGO", "WHATSAPP"]),
});

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const d = parsed.data;
  if (d.shippingMethod !== "RECOJO" && !d.address)
    return NextResponse.json({ error: "Escribe la dirección de entrega" }, { status: 400 });

  // Precios y stock SIEMPRE desde la base de datos, nunca desde el navegador
  const ids = d.items.map((i) => i.productId);
  const prods = await db.select().from(schema.products).where(inArray(schema.products.id, ids));
  const lines: { productId: string; name: string; price: number; cost: number; quantity: number }[] = [];
  for (const it of d.items) {
    const p = prods.find((x) => x.id === it.productId);
    if (!p) return NextResponse.json({ error: "Una joya de tu bolsa ya no existe" }, { status: 400 });
    if (p.status !== "DISPONIBLE" || p.stock < it.quantity)
      return NextResponse.json({ error: `"${p.name}" ya no tiene stock suficiente` }, { status: 409 });
    lines.push({ productId: p.id, name: p.name, price: p.price, cost: p.cost, quantity: it.quantity });
  }
  const subtotal = lines.reduce((a, l) => a + l.price * l.quantity, 0);
  const costTotal = lines.reduce((a, l) => a + l.cost * l.quantity, 0);
  const s = await getSettings();
  const ship = shippingCost(d.shippingMethod, subtotal, s);
  const session = await getSession();

  const paymentMethod = d.paymentMethod === "MERCADO_PAGO" && !mpEnabled() ? "WHATSAPP" : d.paymentMethod;

  const order = await db.transaction(async (tx) => {
    const [o] = await tx
      .insert(schema.orders)
      .values({
        code: await nextOrderCode(),
        userId: session?.uid,
        customerName: d.customerName,
        customerEmail: d.customerEmail,
        customerPhone: d.customerPhone,
        address: d.address,
        district: d.district,
        city: d.city,
        notes: d.notes,
        shippingMethod: d.shippingMethod,
        shippingCost: ship,
        subtotal,
        total: subtotal + ship,
        costTotal,
        paymentMethod,
      })
      .returning();
    await tx.insert(schema.orderItems).values(lines.map((l) => ({ ...l, orderId: o.id })));
    return o;
  });

  if (paymentMethod === "MERCADO_PAGO") {
    try {
      const pref = await createPreference({ ...order, items: lines });
      await db.update(schema.orders).set({ mpPreferenceId: pref.id }).where(eq(schema.orders.id, order.id));
      return NextResponse.json({ code: order.code, redirect: pref.init_point });
    } catch (e) {
      console.error("Mercado Pago", e);
      await db.update(schema.orders).set({ paymentMethod: "WHATSAPP" }).where(eq(schema.orders.id, order.id));
      return NextResponse.json({ code: order.code, redirect: `/pedido/${order.code}?pago=whatsapp` });
    }
  }
  return NextResponse.json({ code: order.code, redirect: `/pedido/${order.code}?pago=whatsapp` });
}

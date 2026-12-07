import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";

const { orders, orderItems, products } = schema;

export async function nextOrderCode() {
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(orders);
  return `CJ-${1001 + Number(n)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

/**
 * Marca un pedido como pagado y descuenta el stock (idempotente).
 * Si una joya llega a 0 unidades pasa a estado VENDIDO automáticamente.
 */
export async function markOrderPaid(orderId: string, mpPaymentId?: string) {
  return db.transaction(async (tx) => {
    const [o] = await tx.select().from(orders).where(eq(orders.id, orderId)).for("update");
    if (!o || o.paidAt) return o;
    const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    for (const it of items) {
      await tx
        .update(products)
        .set({
          stock: sql`greatest(${products.stock} - ${it.quantity}, 0)`,
          status: sql`case when ${products.stock} - ${it.quantity} <= 0 and ${products.status} = 'DISPONIBLE' then 'VENDIDO'::stock_status else ${products.status} end`,
          updatedAt: new Date(),
        })
        .where(eq(products.id, it.productId));
    }
    const [updated] = await tx
      .update(orders)
      .set({
        status: o.status === "PENDIENTE" || o.status === "CANCELADO" ? "PAGADO" : o.status,
        paidAt: new Date(),
        mpPaymentId: mpPaymentId ?? o.mpPaymentId,
      })
      .where(and(eq(orders.id, orderId)))
      .returning();
    return updated;
  });
}

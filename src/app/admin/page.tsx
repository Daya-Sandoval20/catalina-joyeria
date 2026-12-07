import Link from "next/link";
import { and, count, desc, eq, gte, isNotNull, lte, ne, sql, sum } from "drizzle-orm";
import { AlertTriangle, Coins, PenTool, ShoppingCart, TrendingUp, Wallet } from "lucide-react";
import { db, schema } from "@/db";
import { fecha, ORDER_STATUS_LABEL, soles } from "@/lib/format";
import { getGoldHistory } from "@/lib/gold";
import SalesChart from "./SalesChart";

const { orders, orderItems, products, collections, customRequests, reviews } = schema;
const paid = and(isNotNull(orders.paidAt), ne(orders.status, "CANCELADO"));

export default async function AdminHome() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [[month], [all], monthly, byCollection, recent, lowStock, [reqs], [revs], gold, statusCounts] = await Promise.all([
    db
      .select({ ventas: sum(orders.subtotal).mapWith(Number), costo: sum(orders.costTotal).mapWith(Number), n: count() })
      .from(orders)
      .where(and(paid, gte(orders.paidAt, monthStart))),
    db
      .select({ ventas: sum(orders.subtotal).mapWith(Number), costo: sum(orders.costTotal).mapWith(Number), n: count() })
      .from(orders)
      .where(paid),
    db
      .select({
        mes: sql<string>`to_char(date_trunc('month', ${orders.paidAt}), 'YYYY-MM')`,
        ventas: sum(orders.subtotal).mapWith(Number),
        costo: sum(orders.costTotal).mapWith(Number),
      })
      .from(orders)
      .where(and(paid, gte(orders.paidAt, sixMonthsAgo)))
      .groupBy(sql`1`)
      .orderBy(sql`1`),
    db
      .select({
        name: collections.name,
        ventas: sql<number>`sum(${orderItems.price} * ${orderItems.quantity})`.mapWith(Number),
        ganancia: sql<number>`sum((${orderItems.price} - ${orderItems.cost}) * ${orderItems.quantity})`.mapWith(Number),
        piezas: sql<number>`sum(${orderItems.quantity})`.mapWith(Number),
      })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .innerJoin(products, eq(products.id, orderItems.productId))
      .innerJoin(collections, eq(collections.id, products.collectionId))
      .where(paid)
      .groupBy(collections.name)
      .orderBy(desc(sql`2`)),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
    db
      .select()
      .from(products)
      .where(and(eq(products.status, "DISPONIBLE"), lte(products.stock, 2)))
      .orderBy(products.stock)
      .limit(6),
    db.select({ n: count() }).from(customRequests).where(eq(customRequests.status, "NUEVO")),
    db.select({ n: count() }).from(reviews).where(eq(reviews.approved, false)),
    getGoldHistory(2),
    db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status),
  ]);

  // rellena los 6 meses aunque no haya ventas
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const row = monthly.find((m) => m.mes === key);
    return {
      mes: new Intl.DateTimeFormat("es-PE", { month: "short" }).format(d),
      ventas: Math.round(row?.ventas ?? 0),
      ganancia: Math.round((row?.ventas ?? 0) - (row?.costo ?? 0)),
    };
  });

  const mVentas = month.ventas ?? 0;
  const mGan = mVentas - (month.costo ?? 0);
  const tVentas = all.ventas ?? 0;
  const tGan = tVentas - (all.costo ?? 0);
  const sc = Object.fromEntries(statusCounts.map((s) => [s.status, s.n])) as Record<string, number>;
  const toShip = (sc.PAGADO ?? 0) + (sc.EN_PREPARACION ?? 0);

  const kpis = [
    { label: "Ventas del mes", value: soles(mVentas), sub: `${month.n} pedidos pagados`, Icon: Wallet },
    { label: "Ganancia del mes", value: soles(mGan), sub: mVentas ? `Margen ${((mGan / mVentas) * 100).toFixed(0)}%` : "—", Icon: TrendingUp },
    { label: "Por preparar / enviar", value: String(toShip), sub: `${sc.PENDIENTE ?? 0} esperando pago`, Icon: ShoppingCart, href: "/admin/pedidos" },
    { label: "Oro 18k hoy", value: gold.latest ? `S/ ${gold.latest.penPerGram18k.toFixed(2)}` : "—", sub: "por gramo", Icon: Coins, href: "/admin/oro" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-4xl">Resumen</h1>
        <p className="text-stone text-sm">{fecha(now)} · Todo lo que pasa en tu tienda</p>
      </div>

      {(reqs.n > 0 || revs.n > 0) && (
        <div className="flex flex-wrap gap-3">
          {reqs.n > 0 && (
            <Link href="/admin/encargos" className="bg-gold/15 text-gold-dark flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
              <PenTool className="size-4" /> {reqs.n} encargo{reqs.n > 1 ? "s" : ""} nuevo{reqs.n > 1 ? "s" : ""}
            </Link>
          )}
          {revs.n > 0 && (
            <Link href="/admin/resenas" className="bg-ink/5 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
              {revs.n} reseña{revs.n > 1 ? "s" : ""} por aprobar
            </Link>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(({ label, value, sub, Icon, href }) => {
          const inner = (
            <>
              <div className="flex items-center justify-between">
                <p className="text-stone text-xs font-semibold">{label}</p>
                <Icon className="text-gold size-4" />
              </div>
              <p className="font-display mt-2 text-3xl">{value}</p>
              <p className="text-stone text-xs">{sub}</p>
            </>
          );
          return href ? (
            <Link key={label} href={href} className="card p-5 hover:shadow-md">{inner}</Link>
          ) : (
            <div key={label} className="card p-5">{inner}</div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl">Ventas y ganancias</h2>
            <p className="text-stone text-xs">Últimos 6 meses</p>
          </div>
          <SalesChart data={months} />
          <div className="border-sand mt-4 grid grid-cols-2 gap-4 border-t pt-4 text-sm">
            <div>
              <p className="text-stone">Ventas históricas</p>
              <p className="text-lg font-semibold">{soles(tVentas)}</p>
            </div>
            <div>
              <p className="text-stone">Ganancia histórica</p>
              <p className="text-success text-lg font-semibold">{soles(tGan)}</p>
            </div>
          </div>
        </section>
        <section className="card p-6">
          <h2 className="font-display text-2xl">Por colección</h2>
          <ul className="mt-4 space-y-4">
            {byCollection.length === 0 && <li className="text-stone text-sm">Aún no hay ventas pagadas.</li>}
            {byCollection.map((c) => {
              const max = byCollection[0].ventas || 1;
              return (
                <li key={c.name}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{c.name}</span>
                    <span>{soles(c.ventas)}</span>
                  </div>
                  <div className="bg-cream mt-1 h-2 overflow-hidden rounded-full">
                    <div className="bg-gold h-full rounded-full" style={{ width: `${(c.ventas / max) * 100}%` }} />
                  </div>
                  <p className="text-stone mt-1 text-xs">{c.piezas} piezas · ganancia {soles(c.ganancia)}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl">Últimos pedidos</h2>
            <Link href="/admin/pedidos" className="text-sm font-semibold hover:underline">Ver todos</Link>
          </div>
          <ul className="divide-sand mt-3 divide-y">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/pedidos/${o.id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:bg-cream/40">
                  <div>
                    <p className="font-semibold">{o.code} · {o.customerName}</p>
                    <p className="text-stone text-xs">{fecha(o.createdAt)} · {o.paymentMethod === "WHATSAPP" ? "WhatsApp" : "Mercado Pago"}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{soles(o.total)}</p>
                    <p className="text-gold-dark text-xs">{ORDER_STATUS_LABEL[o.status]}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="font-display flex items-center gap-2 text-2xl"><AlertTriangle className="text-gold size-5" /> Poco stock</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {lowStock.length === 0 && <li className="text-stone">Todo con stock suficiente.</li>}
            {lowStock.map((p) => (
              <li key={p.id} className="flex justify-between">
                <Link href={`/admin/productos/${p.id}`} className="hover:underline">{p.name}</Link>
                <span className={p.stock === 0 ? "text-danger font-semibold" : "text-gold-dark font-semibold"}>{p.stock} ud.</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

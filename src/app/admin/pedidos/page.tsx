import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { fecha, ORDER_STATUS_LABEL, SHIPPING_LABEL, soles } from "@/lib/format";
import OrderStatusSelect from "./OrderStatusSelect";

const TABS = ["", "PENDIENTE", "PAGADO", "EN_PREPARACION", "ENVIADO", "ENTREGADO", "CANCELADO"] as const;

export default async function AdminPedidos({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  const orders = await db.query.orders.findMany({
    where: estado ? eq(schema.orders.status, estado as "PAGADO") : undefined,
    with: { items: true },
    orderBy: desc(schema.orders.createdAt),
    limit: 200,
  });
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-4xl">Pedidos</h1>
      <p className="text-stone text-sm">Cambia el estado según avance. Al marcarlo como pagado se descuenta el stock automáticamente.</p>
      <div className="mt-5 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <Link key={t} href={t ? `/admin/pedidos?estado=${t}` : "/admin/pedidos"} className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm ${(estado ?? "") === t ? "bg-ink text-ivory" : "bg-white"}`}>
            {t ? ORDER_STATUS_LABEL[t] : "Todos"}
          </Link>
        ))}
      </div>
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="text-stone border-sand border-b text-left text-xs">
            <tr><th className="p-4">Pedido</th><th className="p-4">Cliente</th><th className="p-4">Joyas</th><th className="p-4">Entrega</th><th className="p-4">Total</th><th className="p-4">Estado</th></tr>
          </thead>
          <tbody className="divide-sand divide-y">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-cream/30">
                <td className="p-4">
                  <Link href={`/admin/pedidos/${o.id}`} className="font-semibold hover:underline">{o.code}</Link>
                  <p className="text-stone text-xs">{fecha(o.createdAt)} · {o.paymentMethod === "WHATSAPP" ? "WhatsApp" : "Mercado Pago"}</p>
                </td>
                <td className="p-4">{o.customerName}<p className="text-stone text-xs">{o.customerPhone}</p></td>
                <td className="max-w-[220px] truncate p-4">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</td>
                <td className="p-4 text-xs">{SHIPPING_LABEL[o.shippingMethod]}</td>
                <td className="p-4 font-semibold">{soles(o.total)}</td>
                <td className="p-4"><OrderStatusSelect id={o.id} status={o.status} /></td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={6} className="text-stone p-8 text-center">No hay pedidos aquí.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

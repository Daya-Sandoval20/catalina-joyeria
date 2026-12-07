import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { fecha, SHIPPING_LABEL, soles, waLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/icons";
import OrderStatusSelect from "../OrderStatusSelect";

export default async function PedidoAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.query.orders.findFirst({ where: eq(schema.orders.id, id), with: { items: true } });
  if (!o) notFound();
  const profit = o.subtotal - o.costTotal;
  const msg = `¡Hola ${o.customerName.split(" ")[0]}! Te escribimos de Catalina Joyería por tu pedido ${o.code} (${soles(o.total)}).`;

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/pedidos" className="text-stone text-sm hover:underline">← Pedidos</Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">{o.code}</h1>
          <p className="text-stone text-sm">{fecha(o.createdAt)} · {o.paymentMethod === "WHATSAPP" ? "Coordinado por WhatsApp" : "Mercado Pago"}{o.paidAt && ` · pagado el ${fecha(o.paidAt)}`}</p>
        </div>
        <OrderStatusSelect id={o.id} status={o.status} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-display text-2xl">Cliente</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div><dt className="text-stone inline">Nombre: </dt><dd className="inline font-medium">{o.customerName}</dd></div>
            <div><dt className="text-stone inline">Celular: </dt><dd className="inline">{o.customerPhone}</dd></div>
            <div><dt className="text-stone inline">Correo: </dt><dd className="inline">{o.customerEmail}</dd></div>
            <div><dt className="text-stone inline">Entrega: </dt><dd className="inline">{SHIPPING_LABEL[o.shippingMethod]}</dd></div>
            {o.address && <div><dt className="text-stone inline">Dirección: </dt><dd className="inline">{o.address}, {o.district} {o.city}</dd></div>}
            {o.notes && <div className="bg-cream mt-2 rounded-lg p-3"><b>Notas:</b> {o.notes}</div>}
          </dl>
          <a href={waLink(o.customerPhone.startsWith("51") ? o.customerPhone : `51${o.customerPhone}`, msg)} target="_blank" rel="noopener" className="btn btn-wa mt-4 w-full !py-2.5 text-sm">
            <WhatsAppIcon className="size-4" /> Escribir al cliente
          </a>
        </section>
        <section className="card p-6">
          <h2 className="font-display text-2xl">Detalle</h2>
          <ul className="divide-sand mt-3 divide-y text-sm">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between py-2">
                <span>{i.quantity} × {i.name}</span>
                <span>{soles(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="border-sand mt-2 space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{soles(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Envío</dt><dd>{soles(o.shippingCost)}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt>Total cobrado</dt><dd>{soles(o.total)}</dd></div>
            <div className="text-stone flex justify-between"><dt>Costo de las joyas</dt><dd>− {soles(o.costTotal)}</dd></div>
            <div className="text-success flex justify-between font-semibold"><dt>Ganancia</dt><dd>{soles(profit)}</dd></div>
          </dl>
          {o.mpPaymentId && <p className="text-stone mt-3 text-xs">ID de pago Mercado Pago: {o.mpPaymentId}</p>}
        </section>
      </div>
    </div>
  );
}

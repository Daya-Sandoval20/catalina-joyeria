import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { db, schema } from "@/db";
import { getSettings } from "@/lib/settings";
import { ORDER_STATUS_LABEL, SHIPPING_LABEL, soles, waLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tu pedido", robots: { index: false } };

export default async function PedidoPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ pago?: string }>;
}) {
  const { code } = await params;
  const { pago } = await searchParams;
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.code, code), with: { items: true } });
  if (!order) notFound();
  const s = await getSettings();

  const paid = !!order.paidAt;
  const failed = pago === "error" && !paid;
  const waText =
    `¡Hola Catalina Joyería! Acabo de hacer el pedido ${order.code}:\n` +
    order.items.map((i) => `• ${i.quantity} × ${i.name}`).join("\n") +
    `\nTotal: ${soles(order.total)} (${SHIPPING_LABEL[order.shippingMethod]})` +
    (paid ? "\nYa está pagado por Mercado Pago ✅" : "\n¿Me envían los datos para pagar?");

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 text-center">
      {paid ? (
        <CheckCircle2 className="text-success mx-auto size-16" />
      ) : failed ? (
        <XCircle className="text-danger mx-auto size-16" />
      ) : (
        <Clock className="text-gold mx-auto size-16" />
      )}
      <h1 className="font-display mt-4 text-5xl">
        {paid ? "¡Gracias por tu compra!" : failed ? "El pago no se completó" : "¡Pedido recibido!"}
      </h1>
      <p className="text-stone mt-3">
        Pedido <b className="text-ink">{order.code}</b> ·{" "}
        {paid ? "Pagado. Te escribiremos para coordinar la entrega." : failed ? "Puedes intentarlo de nuevo o pagar por WhatsApp." : "Escríbenos por WhatsApp para confirmar el pago y separar tus joyas."}
      </p>

      <div className="card mt-8 p-6 text-left">
        <ul className="divide-sand divide-y">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between py-2 text-sm">
              <span>{i.quantity} × {i.name}</span>
              <span>{soles(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="border-sand mt-2 space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between"><span>Envío ({SHIPPING_LABEL[order.shippingMethod]})</span><span>{order.shippingCost ? soles(order.shippingCost) : "Gratis"}</span></div>
          <div className="flex justify-between text-lg font-semibold"><span>Total</span><span>{soles(order.total)}</span></div>
          <div className="text-stone flex justify-between"><span>Estado</span><span>{ORDER_STATUS_LABEL[order.status]}</span></div>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a href={waLink(s.whatsapp, waText)} target="_blank" rel="noopener" className="btn btn-wa">
          <WhatsAppIcon /> {paid ? "Coordinar entrega" : "Enviar pedido por WhatsApp"}
        </a>
        <Link href="/catalogo" className="btn btn-outline">Seguir viendo joyas</Link>
      </div>
    </div>
  );
}

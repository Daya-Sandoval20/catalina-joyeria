import type { Metadata } from "next";
import { MapPin, Package, Store, Truck } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { soles, waLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Envíos y delivery", description: "Delivery en Lima y envíos a todo el Perú." };
export const dynamic = "force-dynamic";

export default async function EnviosPage() {
  const s = await getSettings();
  const cards = [
    { Icon: Truck, t: "Delivery en Lima", price: soles(Number(s.shipping_lima)), d: s.shipping_lima_text },
    { Icon: Package, t: "Envíos a provincia", price: soles(Number(s.shipping_provincia)), d: s.shipping_provincia_text },
    { Icon: Store, t: "Recojo coordinado", price: "Gratis", d: "Coordinamos por WhatsApp un punto y horario de entrega." },
  ];
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <p className="eyebrow">Envíos</p>
      <h1 className="font-display mt-3 text-5xl sm:text-6xl">Tu joya, hasta tu puerta</h1>
      <p className="text-stone mt-4 max-w-2xl text-lg">Todas las joyas van en su cajita de regalo, bien protegidas y con seguimiento.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {cards.map(({ Icon, t, price, d }) => (
          <div key={t} className="card p-6">
            <Icon className="text-gold size-8" />
            <h2 className="font-display mt-4 text-2xl">{t}</h2>
            <p className="mt-1 text-xl font-semibold">{price}</p>
            <p className="text-stone mt-3 text-sm">{d}</p>
          </div>
        ))}
      </div>
      <div className="card mt-10 space-y-5 p-8">
        <h2 className="font-display text-3xl">Preguntas frecuentes</h2>
        {[
          ["¿Cuándo sale mi pedido?", "Las joyas en stock salen en 24–48 h hábiles después de confirmado el pago. Las piezas a pedido, cuando estén listas (3–10 días)."],
          ["¿Puedo pagar contra entrega?", "En Lima podemos coordinarlo por WhatsApp para pedidos menores. Para piezas de oro pedimos un adelanto."],
          ["¿Hacen cambios?", "Sí, dentro de 7 días si la joya está sin uso y en su empaque. Las piezas personalizadas no tienen cambio."],
          ["¿Cómo sé dónde está mi pedido?", "Te enviamos el código de seguimiento de la agencia por WhatsApp apenas lo despachamos."],
        ].map(([q, a]) => (
          <details key={q} className="border-sand group border-b pb-4">
            <summary className="flex cursor-pointer items-center gap-2 font-semibold"><MapPin className="text-gold size-4" /> {q}</summary>
            <p className="text-stone mt-2 pl-6 text-sm">{a}</p>
          </details>
        ))}
        <a href={waLink(s.whatsapp, "¡Hola! Tengo una consulta sobre envíos.")} target="_blank" rel="noopener" className="btn btn-wa">
          <WhatsAppIcon /> Otra duda? Escríbenos
        </a>
      </div>
    </div>
  );
}

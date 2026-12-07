import type { Metadata } from "next";
import CustomRequestForm from "@/components/CustomRequestForm";
import JewelArt from "@/components/JewelArt";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Joyas a pedido",
  description: "Encarga aretes, pulseras, collares, brazaletes o anillos a medida en oro 18k, plata o tejidos.",
};
export const dynamic = "force-dynamic";

export default async function EncargosPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Joyas a pedido</p>
          <h1 className="font-display mt-3 text-5xl leading-tight sm:text-6xl">Si no está en el catálogo, te la hacemos</h1>
          <p className="text-stone mt-5 text-lg">
            Aretes, pulseras, collares, brazaletes, anillos, dijes, tobilleras… Diseñamos contigo cada detalle: material,
            medida, grabado y acabado.
          </p>
          <ol className="mt-8 space-y-4">
            {[
              ["Cuéntanos tu idea", "Con una descripción o una foto de referencia."],
              ["Te cotizamos", "Te escribimos por WhatsApp con precio y tiempo de entrega."],
              ["Separas con un adelanto", "Por Mercado Pago, Yape, Plin o transferencia."],
              ["La hacemos y te la enviamos", "Te mostramos avances y coordinamos la entrega."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="bg-gold/15 text-gold-dark font-display grid size-9 shrink-0 place-items-center rounded-full text-lg">{i + 1}</span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-stone text-sm">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[["anillos", "Oro rosado 18k"], ["collares", "Oro amarillo 18k"], ["pulseras", "Hilo encerado"], ["aretes", "Cristal de Murano"]].map(([c, m], i) => (
            <div key={i} className={`overflow-hidden rounded-3xl shadow-lg ${i % 2 ? "mt-8" : ""}`}>
              <JewelArt category={c} material={m} seed={i} className="aspect-square w-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-16">
        <CustomRequestForm whatsapp={s.whatsapp} />
      </div>
    </div>
  );
}

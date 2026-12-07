import type { Metadata } from "next";
import Link from "next/link";
import JewelArt from "@/components/JewelArt";

export const metadata: Metadata = { title: "Materiales y cuidados", description: "Oro 18k, plata 950, hilo encerado y cristal de Murano: con qué hacemos nuestras joyas." };

const MATS = [
  {
    name: "Oro 18 kilates",
    art: { category: "anillos", material: "Oro amarillo 18k" },
    text: "75% oro puro aleado con otros metales para darle resistencia. Lo trabajamos en tres tonos: amarillo (el clásico), blanco (rodinado, brillo plateado) y rosado (con un toque de cobre).",
    care: "Guárdalo separado para que no se raye, límpialo con agua tibia y jabón neutro, sécalo con paño suave.",
    link: "/catalogo?coleccion=oro-18k",
  },
  {
    name: "Plata 950 y 925",
    art: { category: "brazaletes", material: "Plata 950" },
    text: "La plata peruana 950 tiene 95% de pureza: más blanca y noble. La 925 (sterling) es un poco más dura, ideal para cadenas finas.",
    care: "Evita perfumes, cloro y el agua de mar. Si se oscurece, frótala con un paño de pulir plata.",
    link: "/catalogo?coleccion=plata",
  },
  {
    name: "Hilo encerado",
    art: { category: "pulseras", material: "Hilo encerado" },
    text: "Hilo resistente al agua con el que se tejen a mano nuestras pulseras de macramé, nudo por nudo. Se combina con dijes de plata.",
    care: "Resiste el agua, pero dura más si te la quitas para dormir y al bañarte.",
    link: "/catalogo?coleccion=pulseras-tejidas",
  },
  {
    name: "Cristal de Murano",
    art: { category: "aretes", material: "Cristal de Murano" },
    text: "Cuentas de vidrio artístico al estilo de Murano, con colores intensos que no se decoloran. Cada cuenta es distinta.",
    care: "Es vidrio: evita golpes y caídas. Límpialas con un paño húmedo.",
    link: "/catalogo?coleccion=murano",
  },
];

export default function MaterialesPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <p className="eyebrow">Materiales</p>
      <h1 className="font-display mt-3 text-5xl sm:text-6xl">Con qué hacemos cada joya</h1>
      <p className="text-stone mt-4 max-w-2xl text-lg">Trabajamos solo con materiales que nosotros mismos usaríamos. Así los reconoces y los cuidas.</p>
      <div className="mt-12 space-y-8">
        {MATS.map((m, i) => (
          <article key={m.name} className={`card grid items-center overflow-hidden md:grid-cols-[280px_1fr] ${i % 2 ? "md:grid-cols-[1fr_280px]" : ""}`}>
            <div className={i % 2 ? "md:order-2" : ""}>
              <JewelArt {...m.art} seed={i} className="aspect-square w-full" />
            </div>
            <div className="p-8">
              <h2 className="font-display text-3xl">{m.name}</h2>
              <p className="text-stone mt-3">{m.text}</p>
              <p className="bg-cream mt-4 rounded-xl p-4 text-sm"><b>Cuidados:</b> {m.care}</p>
              <Link href={m.link} className="mt-4 inline-block text-sm font-semibold hover:underline">Ver joyas en {m.name.toLowerCase()} →</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

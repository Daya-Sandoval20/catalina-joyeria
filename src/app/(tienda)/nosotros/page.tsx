import type { Metadata } from "next";
import Link from "next/link";
import JewelArt from "@/components/JewelArt";
import { SocialLinks } from "@/components/Footer";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Nosotros", description: "Catalina Joyería: una familia que hace joyas." };
export const dynamic = "force-dynamic";

export default async function NosotrosPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <p className="eyebrow">Nosotros</p>
      <h1 className="font-display mt-3 text-5xl leading-tight sm:text-6xl">Una familia que hace joyas</h1>
      <div className="mt-10 grid items-center gap-10 md:grid-cols-2">
        <div className="text-stone space-y-4 text-lg leading-relaxed">
          {/* ✏️ Edita este texto con la historia real de la familia */}
          <p>
            Catalina Joyería nació en casa. Lo que empezó con unas cuantas piezas de oro y plata para amigas y familia se
            convirtió en un taller donde cada joya se trabaja con calma y a mano.
          </p>
          <p>
            Con el tiempo se sumó la línea artesanal: pulseras tejidas nudo por nudo y piezas con cristal de Murano, llenas
            de color. Distintos materiales, el mismo cuidado.
          </p>
          <p className="text-ink font-medium">Todo lo que ves aquí lo hacemos nosotros.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="overflow-hidden rounded-3xl"><JewelArt category="collares" material="Oro amarillo 18k" className="aspect-[3/4] w-full" /></div>
          <div className="mt-10 overflow-hidden rounded-3xl"><JewelArt category="pulseras" material="Hilo encerado" seed={3} className="aspect-[3/4] w-full" /></div>
        </div>
      </div>
      <div className="card mt-14 p-8 text-center">
        <p className="font-display text-3xl">Síguenos y mira cada pieza nueva</p>
        <SocialLinks s={s} className="text-gold-dark mt-5 justify-center" />
        <Link href="/encargos" className="btn btn-primary mt-6">Encargar una joya</Link>
      </div>
    </div>
  );
}

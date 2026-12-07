import Link from "next/link";
import { ArrowRight, Gem, MessageCircle, PackageCheck, Sparkles, Truck } from "lucide-react";
import JewelArt from "@/components/JewelArt";
import ProductCard from "@/components/ProductCard";
import GoldTicker from "@/components/GoldTicker";
import { SocialLinks } from "@/components/Footer";
import { SectionTitle, Stars } from "@/components/ui";
import { getCollections, latestReviews, listFeatured, stockSummary } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { fecha, waLink } from "@/lib/format";

export const dynamic = "force-dynamic";

const COLLECTION_ART: Record<string, { category: string; material: string }> = {
  "oro-18k": { category: "aretes", material: "Oro amarillo 18k" },
  plata: { category: "brazaletes", material: "Plata 950" },
  "pulseras-tejidas": { category: "pulseras", material: "Hilo encerado" },
  murano: { category: "pulseras", material: "Cristal de Murano" },
};

export default async function Home() {
  const [featured, cols, reviews, stock, s] = await Promise.all([
    listFeatured(),
    getCollections(),
    latestReviews(6),
    stockSummary(),
    getSettings(),
  ]);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pt-10 pb-20 lg:grid-cols-2 lg:pt-16">
          <div className="fade-up">
            <p className="eyebrow">Joyería familiar · Hecho en el Perú</p>
            <h1 className="font-display mt-4 text-5xl leading-[1.02] sm:text-7xl">
              Joyas hechas <br />
              <em className="shimmer-gold not-italic">por nuestras manos</em>
            </h1>
            <p className="text-stone mt-6 max-w-lg text-lg">
              Oro 18k y plata 950 trabajados en nuestro taller, y pulseras tejidas y de Murano hechas una por una. Mira lo
              que hacemos, pide lo que te guste o encárganos la joya que imaginas.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogo" className="btn btn-primary">
                Ver catálogo <ArrowRight className="size-4" />
              </Link>
              <Link href="/encargos" className="btn btn-outline">
                Encargar una joya
              </Link>
            </div>
            <dl className="mt-10 flex gap-8 text-sm">
              <div>
                <dt className="text-stone">En stock</dt>
                <dd className="font-display text-3xl">{stock.DISPONIBLE ?? 0}</dd>
              </div>
              <div>
                <dt className="text-stone">A pedido</dt>
                <dd className="font-display text-3xl">{stock.A_PEDIDO ?? 0}</dd>
              </div>
              <div>
                <dt className="text-stone">Ya vendidas</dt>
                <dd className="font-display text-3xl">{stock.VENDIDO ?? 0}</dd>
              </div>
            </dl>
          </div>
          <div className="relative grid grid-cols-2 gap-4">
            <div className="fade-up overflow-hidden rounded-[2rem] shadow-xl" style={{ animationDelay: "100ms" }}>
              <JewelArt category="collares" material="Oro amarillo 18k" className="aspect-[4/5] w-full" />
            </div>
            <div className="mt-12 grid gap-4">
              <div className="fade-up overflow-hidden rounded-[2rem] shadow-xl" style={{ animationDelay: "200ms" }}>
                <JewelArt category="pulseras" material="Cristal de Murano" seed={2} className="aspect-square w-full" />
              </div>
              <div className="fade-up overflow-hidden rounded-[2rem] shadow-xl" style={{ animationDelay: "300ms" }}>
                <JewelArt category="anillos" material="Plata 950" className="aspect-square w-full" />
              </div>
            </div>
            <div className="bg-ivory/95 absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl px-5 py-3 shadow-lg">
              <Sparkles className="text-gold size-5" />
              <p className="text-sm">
                <b>¿No está en el catálogo?</b> Te la hacemos a medida.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COLECCIONES */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <SectionTitle eyebrow="Lo que hacemos" title="Cuatro colecciones, una sola familia">
          La joyería en oro y plata sale de nuestro taller; las pulseras tejidas y de Murano, de nuestra línea artesanal.
        </SectionTitle>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cols.map((c, i) => (
            <Link
              key={c.id}
              href={`/catalogo?coleccion=${c.slug}`}
              className="group card fade-up overflow-hidden transition hover:-translate-y-1 hover:shadow-xl"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="aspect-[4/3] overflow-hidden">
                <JewelArt
                  {...(COLLECTION_ART[c.slug] ?? { category: "collares", material: "Plata 950" })}
                  seed={i}
                  className="h-full w-full transition duration-700 group-hover:scale-110"
                />
              </div>
              <div className="p-5">
                <p className="text-gold-dark text-[11px] font-semibold tracking-wider uppercase">{c.maker}</p>
                <h3 className="font-display mt-1 text-2xl">{c.name}</h3>
                <p className="text-stone mt-1 line-clamp-2 text-sm">{c.description}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">
                  {c.total} piezas <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* DESTACADOS */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Recién salidas del taller</p>
            <h2 className="font-display mt-2 text-4xl sm:text-5xl">Piezas favoritas</h2>
          </div>
          <Link href="/catalogo" className="hidden text-sm font-semibold hover:underline sm:block">
            Ver todo →
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>
      </section>

      {/* ORO */}
      <section className="mx-auto max-w-5xl px-6 py-10">
        <GoldTicker />
      </section>

      {/* CÓMO COMPRAR */}
      <section className="bg-cream mt-16 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <SectionTitle eyebrow="Fácil y seguro" title="Así de simple es pedir" />
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              { Icon: Gem, t: "Elige tu joya", d: "Mira el catálogo: verás qué hay en stock, qué es a pedido y qué ya se vendió." },
              { Icon: MessageCircle, t: "Escríbenos", d: "Resolvemos tus dudas por WhatsApp: tallas, grabados, fotos reales." },
              { Icon: PackageCheck, t: "Paga seguro", d: "Con Mercado Pago (tarjeta o Yape) desde la web, o coordinando por WhatsApp." },
              { Icon: Truck, t: "Recíbela", d: "Delivery en Lima en 24–48 h y envíos a provincia con seguimiento." },
            ].map(({ Icon, t, d }, i) => (
              <div key={t} className="rounded-2xl bg-white/70 p-6">
                <div className="flex items-center gap-3">
                  <span className="bg-ink text-ivory grid size-10 place-items-center rounded-full font-display text-lg">{i + 1}</span>
                  <Icon className="text-gold size-6" />
                </div>
                <h3 className="font-display mt-4 text-2xl">{t}</h3>
                <p className="text-stone mt-2 text-sm">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ENCARGOS */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="bg-ink text-ivory relative grid overflow-hidden rounded-[2rem] md:grid-cols-2">
          <div className="p-10 sm:p-14">
            <p className="eyebrow !text-gold-light">Joyas a pedido</p>
            <h2 className="font-display mt-3 text-4xl sm:text-5xl">¿La imaginas? Te la hacemos.</h2>
            <p className="mt-4 text-ivory/75">
              Aretes, pulseras, collares, brazaletes, anillos, dijes… en oro 18k, plata o tejidos. Cuéntanos tu idea o
              envíanos una foto de referencia y te cotizamos sin compromiso.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/encargos" className="btn btn-gold">
                Pedir cotización
              </Link>
              <a
                href={waLink(s.whatsapp, "¡Hola! Quisiera encargar una joya personalizada.")}
                target="_blank"
                rel="noopener"
                className="btn border border-ivory/30 text-ivory hover:bg-ivory/10"
              >
                Hablar por WhatsApp
              </a>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 p-6 opacity-90 md:p-10">
            {[
              ["anillos", "Oro rosado 18k"],
              ["dijes", "Oro amarillo 18k"],
              ["aretes", "Cristal de Murano"],
              ["brazaletes", "Oro blanco 18k"],
              ["pulseras", "Hilo encerado"],
              ["collares", "Plata 950"],
            ].map(([c, m], i) => (
              <div key={i} className="overflow-hidden rounded-2xl">
                <JewelArt category={c} material={m} seed={i} className="aspect-square w-full" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RESEÑAS */}
      <section className="mx-auto max-w-7xl px-6 py-10">
        <SectionTitle eyebrow="Reseñas" title="Lo que dicen nuestras clientas" />
        {reviews.length ? (
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.id} className="card p-6">
                <Stars value={r.rating} />
                <blockquote className="font-display mt-3 text-xl leading-snug">“{r.comment}”</blockquote>
                <figcaption className="text-stone mt-4 text-sm">
                  <b className="text-ink">{r.authorName}</b> · sobre{" "}
                  <Link href={`/producto/${r.productSlug}`} className="underline">
                    {r.productName}
                  </Link>{" "}
                  · {fecha(r.createdAt)}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="text-stone mt-8 text-center">
            Aún no hay reseñas publicadas. ¿Ya tienes una de nuestras joyas? Déjanos tu opinión en la página del producto.
          </p>
        )}
      </section>

      {/* REDES */}
      <section className="mx-auto max-w-4xl px-6 py-16 text-center">
        <p className="eyebrow">Síguenos</p>
        <h2 className="font-display mt-3 text-4xl">Mira cada pieza nueva en nuestras redes</h2>
        <p className="text-stone mt-3">Publicamos fotos y videos reales de cada joya antes de que se agote.</p>
        <SocialLinks s={s} className="mt-6 justify-center text-gold-dark" />
      </section>
    </>
  );
}

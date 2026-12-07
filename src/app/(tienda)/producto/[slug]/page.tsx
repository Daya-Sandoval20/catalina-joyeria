import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, ShieldCheck, Truck } from "lucide-react";
import ProductBuy, { Gallery } from "@/components/ProductBuy";
import ProductCard from "@/components/ProductCard";
import ReviewForm from "@/components/ReviewForm";
import { StockBadge, Stars } from "@/components/ui";
import { getProductBySlug, listProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { getSession } from "@/lib/auth";
import { fecha, soles } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.name} en ${p.material}. ${p.description}`,
    openGraph: { images: p.images[0] ? [p.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const [s, session, related] = await Promise.all([
    getSettings(),
    getSession(),
    listProducts({ coleccion: p.collection.slug }, 5),
  ]);
  const avg = p.reviews.length ? p.reviews.reduce((a, r) => a + r.rating, 0) / p.reviews.length : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    material: p.material,
    image: p.images,
    brand: { "@type": "Brand", name: "Catalina Joyería" },
    offers: {
      "@type": "Offer",
      priceCurrency: "PEN",
      price: p.price,
      availability:
        p.status === "DISPONIBLE" ? "https://schema.org/InStock" : p.status === "A_PEDIDO" ? "https://schema.org/PreOrder" : "https://schema.org/SoldOut",
    },
    ...(p.reviews.length && { aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: p.reviews.length } }),
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-stone mb-6 text-sm">
        <Link href="/catalogo" className="hover:underline">Catálogo</Link> /{" "}
        <Link href={`/catalogo?coleccion=${p.collection.slug}`} className="hover:underline">{p.collection.name}</Link> /{" "}
        <span className="text-ink">{p.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <Gallery p={p} />
        <div>
          <div className="flex items-center gap-3">
            <StockBadge status={p.status} stock={p.stock} />
            <span className="text-gold-dark text-xs font-semibold tracking-wider uppercase">{p.collection.maker}</span>
          </div>
          <h1 className="font-display mt-3 text-5xl leading-tight">{p.name}</h1>
          {p.reviews.length > 0 && (
            <a href="#resenas" className="text-stone mt-2 flex items-center gap-2 text-sm">
              <Stars value={avg} /> {avg.toFixed(1)} · {p.reviews.length} reseña{p.reviews.length > 1 ? "s" : ""}
            </a>
          )}
          <p className="mt-4 text-3xl font-semibold">{soles(p.price)}</p>
          <p className="text-stone mt-4 leading-relaxed">{p.description}</p>

          <dl className="card mt-6 grid grid-cols-2 gap-px overflow-hidden bg-sand text-sm">
            {[
              ["Material", p.material],
              ["Tipo", p.category[0].toUpperCase() + p.category.slice(1)],
              ["Peso aprox.", p.weightGrams ? `${p.weightGrams} g` : "—"],
              ["Disponibilidad", p.status === "DISPONIBLE" ? `${p.stock} en stock` : p.status === "A_PEDIDO" ? "Se hace a pedido" : "Vendida"],
            ].map(([k, v]) => (
              <div key={k} className="bg-white p-4">
                <dt className="text-stone text-xs">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          {p.status === "VENDIDO" && (
            <p className="bg-blush/60 mt-6 rounded-2xl p-4 text-sm">
              Esta pieza ya encontró dueña ✨ La dejamos aquí para que veas nuestro trabajo. <b>Podemos hacerte una igual o parecida.</b>
            </p>
          )}

          <div className="mt-6">
            <ProductBuy p={p} whatsapp={s.whatsapp} />
          </div>

          <ul className="text-stone mt-8 space-y-3 text-sm">
            <li className="flex gap-3"><Truck className="text-gold size-5 shrink-0" /> {s.shipping_lima_text}</li>
            <li className="flex gap-3"><Clock className="text-gold size-5 shrink-0" /> Piezas a pedido: de 3 a 10 días según el trabajo.</li>
            <li className="flex gap-3"><ShieldCheck className="text-gold size-5 shrink-0" /> Pago seguro con Mercado Pago. Oro y plata certificados.</li>
          </ul>
        </div>
      </div>

      <section id="resenas" className="mt-20 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-4xl">Reseñas</h2>
          {p.reviews.length ? (
            <ul className="mt-6 space-y-4">
              {p.reviews.map((r) => (
                <li key={r.id} className="card p-5">
                  <div className="flex items-center justify-between">
                    <Stars value={r.rating} />
                    <span className="text-stone text-xs">{fecha(r.createdAt)}</span>
                  </div>
                  <p className="mt-2">{r.comment}</p>
                  <p className="text-stone mt-2 text-sm font-semibold">{r.authorName}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-stone mt-4">Todavía no hay reseñas de esta joya. ¡Sé la primera!</p>
          )}
        </div>
        <ReviewForm productId={p.id} slug={p.slug} defaultName={session?.name} />
      </section>

      {related.filter((r) => r.id !== p.id).length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-4xl">También te puede gustar</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related
              .filter((r) => r.id !== p.id)
              .slice(0, 4)
              .map((r, i) => (
                <ProductCard key={r.id} p={r} index={i} />
              ))}
          </div>
        </section>
      )}
    </div>
  );
}

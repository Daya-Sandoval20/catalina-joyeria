import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CatalogFilters from "@/components/CatalogFilters";
import ProductCard from "@/components/ProductCard";
import { getCollections, listProducts, type ProductFilters } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Catálogo",
  description: "Aretes, pulseras, collares, brazaletes y anillos en oro 18k, plata 950, tejidos y Murano.",
};

export default async function Catalogo({ searchParams }: { searchParams: Promise<ProductFilters> }) {
  const f = await searchParams;
  const [products, cols] = await Promise.all([listProducts(f), getCollections()]);
  const current = cols.find((c) => c.slug === f.coleccion);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <p className="eyebrow">{current ? current.maker : "Catálogo completo"}</p>
      <h1 className="font-display mt-2 text-5xl sm:text-6xl">{current ? current.name : "Nuestras joyas"}</h1>
      <p className="text-stone mt-3 max-w-2xl">
        {current?.description ??
          "Todo lo que hacemos en un solo lugar. Las piezas vendidas se quedan aquí para que veas nuestro trabajo: si te gusta una, te hacemos otra igual."}
      </p>

      <div className="mt-8">
        <Suspense>
          <CatalogFilters collections={cols} />
        </Suspense>
      </div>

      <p className="text-stone mt-8 text-sm">{products.length} piezas</p>
      {products.length ? (
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="card mt-6 p-12 text-center">
          <p className="font-display text-3xl">No encontramos esa joya… ¡todavía!</p>
          <p className="text-stone mt-2">Podemos hacerla a pedido. Cuéntanos qué buscas.</p>
          <Link href="/encargos" className="btn btn-primary mt-6">
            Encargar una joya
          </Link>
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db, schema } from "@/db";
import ProductImage from "@/components/ProductImage";
import { soles } from "@/lib/format";
import StockControl from "./StockControl";

export default async function AdminProductos({ searchParams }: { searchParams: Promise<{ ok?: string; c?: string }> }) {
  const { ok, c } = await searchParams;
  const cols = await db.select().from(schema.collections).orderBy(asc(schema.collections.sortOrder));
  const rows = await db
    .select({ p: schema.products, col: schema.collections.name })
    .from(schema.products)
    .innerJoin(schema.collections, eq(schema.collections.id, schema.products.collectionId))
    .where(c ? eq(schema.collections.slug, c) : undefined)
    .orderBy(asc(schema.collections.sortOrder), asc(schema.products.name));

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Joyas y stock</h1>
          <p className="text-stone text-sm">{rows.length} piezas · cambia el stock directo desde la lista</p>
        </div>
        <Link href="/admin/productos/nuevo" className="btn btn-primary"><Plus className="size-4" /> Nueva joya</Link>
      </div>
      {ok && <p className="bg-success/10 text-success mt-4 rounded-xl px-4 py-3 text-sm font-medium">Joya guardada ✔</p>}
      <div className="mt-5 flex gap-2 overflow-x-auto">
        <Link href="/admin/productos" className={`rounded-full px-4 py-1.5 text-sm ${!c ? "bg-ink text-ivory" : "bg-white"}`}>Todas</Link>
        {cols.map((x) => (
          <Link key={x.id} href={`/admin/productos?c=${x.slug}`} className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm ${c === x.slug ? "bg-ink text-ivory" : "bg-white"}`}>
            {x.name}
          </Link>
        ))}
      </div>
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-stone border-sand border-b text-left text-xs">
            <tr>
              <th className="p-4">Joya</th>
              <th className="p-4">Colección</th>
              <th className="p-4">Precio</th>
              <th className="p-4">Ganancia</th>
              <th className="p-4">Stock y estado</th>
            </tr>
          </thead>
          <tbody className="divide-sand divide-y">
            {rows.map(({ p, col }) => (
              <tr key={p.id} className="hover:bg-cream/30">
                <td className="p-4">
                  <Link href={`/admin/productos/${p.id}`} className="flex items-center gap-3">
                    <div className="size-12 shrink-0 overflow-hidden rounded-lg">
                      <ProductImage src={p.images[0]} alt="" category={p.category} material={p.material} />
                    </div>
                    <div>
                      <p className="font-semibold hover:underline">{p.name} {p.featured && <span className="text-gold">★</span>}</p>
                      <p className="text-stone text-xs">{p.material} · {p.category}</p>
                    </div>
                  </Link>
                </td>
                <td className="p-4">{col}</td>
                <td className="p-4 font-semibold">{soles(p.price)}</td>
                <td className="text-success p-4">{soles(p.price - p.cost)}</td>
                <td className="p-4"><StockControl id={p.id} status={p.status} stock={p.stock} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

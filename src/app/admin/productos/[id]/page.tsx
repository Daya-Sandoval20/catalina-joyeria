import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import ProductForm from "../ProductForm";
import { deleteProduct } from "../../actions";

export default async function EditarJoya({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product] = await db.select().from(schema.products).where(eq(schema.products.id, id));
  if (!product) notFound();
  const cols = await db.select().from(schema.collections).orderBy(asc(schema.collections.sortOrder));
  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/productos" className="text-stone text-sm hover:underline">← Joyas</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl">{product.name}</h1>
        <div className="flex gap-2">
          <Link href={`/producto/${product.slug}`} target="_blank" className="btn btn-outline !py-2 text-sm">Ver en tienda</Link>
          <form action={deleteProduct.bind(null, product.id)}>
            <button className="btn !py-2 text-sm text-danger hover:bg-danger/10">Eliminar</button>
          </form>
        </div>
      </div>
      <ProductForm product={product} collections={cols} />
    </div>
  );
}

import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import ProductForm from "../ProductForm";

export default async function NuevaJoya() {
  const cols = await db.select().from(schema.collections).orderBy(asc(schema.collections.sortOrder));
  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/productos" className="text-stone text-sm hover:underline">← Joyas</Link>
      <h1 className="font-display mt-2 mb-6 text-4xl">Nueva joya</h1>
      <ProductForm collections={cols} />
    </div>
  );
}

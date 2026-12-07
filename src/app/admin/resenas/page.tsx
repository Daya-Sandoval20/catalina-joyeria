import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { Stars } from "@/components/ui";
import { fecha } from "@/lib/format";
import { approveReview, deleteReview } from "../actions";

export default async function AdminResenas() {
  const rows = await db
    .select({ r: schema.reviews, product: schema.products.name })
    .from(schema.reviews)
    .innerJoin(schema.products, eq(schema.products.id, schema.reviews.productId))
    .orderBy(schema.reviews.approved, desc(schema.reviews.createdAt));
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-4xl">Reseñas</h1>
      <p className="text-stone text-sm">Las reseñas nuevas no aparecen en la tienda hasta que las apruebes.</p>
      <ul className="mt-6 space-y-3">
        {!rows.length && <li className="card text-stone p-8 text-center">Aún no hay reseñas.</li>}
        {rows.map(({ r, product }) => (
          <li key={r.id} className={`card p-5 ${!r.approved ? "border-gold" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <Stars value={r.rating} />
                <span className="font-semibold">{r.authorName}</span>
                <span className="text-stone text-xs">sobre {product} · {fecha(r.createdAt)}</span>
              </div>
              {!r.approved && <span className="bg-gold/15 text-gold-dark rounded-full px-2 py-0.5 text-xs font-semibold">Pendiente</span>}
            </div>
            <p className="mt-2">{r.comment}</p>
            <div className="mt-3 flex gap-2">
              <form action={approveReview.bind(null, r.id, !r.approved)}>
                <button className={`btn !py-1.5 text-xs ${r.approved ? "btn-outline" : "btn-primary"}`}>{r.approved ? "Ocultar" : "Aprobar y publicar"}</button>
              </form>
              <form action={deleteReview.bind(null, r.id)}>
                <button className="btn text-danger hover:bg-danger/10 !py-1.5 text-xs">Eliminar</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

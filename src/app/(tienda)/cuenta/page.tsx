import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions";
import { fecha, ORDER_STATUS_LABEL, soles } from "@/lib/format";

export const metadata = { title: "Mi cuenta", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CuentaPage() {
  const s = await requireUser();
  const orders = await db.query.orders.findMany({
    where: eq(schema.orders.userId, s.uid),
    with: { items: true },
    orderBy: desc(schema.orders.createdAt),
  });
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Mi cuenta</p>
          <h1 className="font-display mt-2 text-5xl">Hola, {s.name.split(" ")[0]}</h1>
        </div>
        <div className="flex gap-2">
          {s.role === "ADMIN" && <Link href="/admin" className="btn btn-gold">Panel admin</Link>}
          <form action={logout}><button className="btn btn-outline">Cerrar sesión</button></form>
        </div>
      </div>
      <h2 className="font-display mt-12 text-3xl">Mis pedidos</h2>
      {orders.length ? (
        <ul className="mt-4 space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/pedido/${o.code}`} className="card flex flex-wrap items-center justify-between gap-3 p-5 hover:shadow-md">
                <div>
                  <p className="font-semibold">{o.code}</p>
                  <p className="text-stone text-sm">{fecha(o.createdAt)} · {o.items.map((i) => i.name).join(", ")}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{soles(o.total)}</p>
                  <p className="text-gold-dark text-sm">{ORDER_STATUS_LABEL[o.status]}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-stone mt-4">Aún no tienes pedidos. <Link href="/catalogo" className="underline">Mira el catálogo</Link>.</p>
      )}
    </div>
  );
}

import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/app/actions";
import AdminNav from "./AdminNav";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  const [[pend], [rev], [req]] = await Promise.all([
    db.select({ n: count() }).from(schema.orders).where(eq(schema.orders.status, "PAGADO")),
    db.select({ n: count() }).from(schema.reviews).where(eq(schema.reviews.approved, false)),
    db.select({ n: count() }).from(schema.customRequests).where(eq(schema.customRequests.status, "NUEVO")),
  ]);
  return (
    <div className="bg-[#f4f1ec] min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-ink text-ivory flex flex-col lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between px-6 py-5 lg:block">
          <Link href="/admin">
            <p className="font-display text-2xl">Catalina</p>
            <p className="text-gold-light text-[9px] tracking-[0.4em] uppercase">Panel admin</p>
          </Link>
          <Link href="/" className="text-ivory/60 text-xs hover:text-ivory lg:mt-3 lg:block">← Ver tienda</Link>
        </div>
        <AdminNav badges={{ pedidos: pend.n, resenas: rev.n, encargos: req.n }} />
        <div className="mt-auto hidden border-t border-ivory/10 p-5 text-sm lg:block">
          <p className="text-ivory/60">Sesión de</p>
          <p className="font-semibold">{s.name}</p>
          <form action={logout}><button className="text-gold-light mt-2 text-xs hover:underline">Cerrar sesión</button></form>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}

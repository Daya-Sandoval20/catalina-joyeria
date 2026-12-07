import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { fecha, REQUEST_STATUS_LABEL, waLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/icons";
import { updateRequest } from "../actions";

export default async function AdminEncargos() {
  const rows = await db.select().from(schema.customRequests).orderBy(desc(schema.customRequests.createdAt));
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-4xl">Encargos a medida</h1>
      <p className="text-stone text-sm">Pedidos de joyas personalizadas que llegan desde la web.</p>
      <div className="mt-6 space-y-4">
        {!rows.length && <p className="card text-stone p-8 text-center">Aún no hay encargos.</p>}
        {rows.map((r) => (
          <article key={r.id} className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl">{r.pieceType} · {r.material}</p>
                <p className="text-stone text-sm">{r.name} · {r.phone}{r.email && ` · ${r.email}`} · {fecha(r.createdAt)}</p>
              </div>
              <a href={waLink(r.phone.startsWith("51") ? r.phone : `51${r.phone}`, `¡Hola ${r.name.split(" ")[0]}! Te escribimos de Catalina Joyería por tu encargo de ${r.pieceType.toLowerCase()} en ${r.material.toLowerCase()}.`)} target="_blank" rel="noopener" className="btn btn-wa !py-2 text-sm">
                <WhatsAppIcon className="size-4" /> Cotizar
              </a>
            </div>
            <p className="mt-3">{r.description}</p>
            <div className="text-stone mt-2 flex flex-wrap gap-4 text-sm">
              {r.budget && <span>Presupuesto: <b className="text-ink">{r.budget}</b></span>}
              {r.referenceUrl && <a href={r.referenceUrl} target="_blank" rel="noopener" className="underline">Ver referencia</a>}
            </div>
            <form action={updateRequest} className="border-sand mt-4 flex flex-wrap items-end gap-3 border-t pt-4">
              <input type="hidden" name="id" value={r.id} />
              <div>
                <label className="label">Estado</label>
                <select name="status" defaultValue={r.status} className="input !py-2 text-sm">
                  {Object.entries(REQUEST_STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </div>
              <div className="min-w-[200px] flex-1">
                <label className="label">Notas internas</label>
                <input name="adminNotes" defaultValue={r.adminNotes ?? ""} className="input !py-2 text-sm" placeholder="Cotizado en S/ 850, entrega 15/12…" />
              </div>
              <button className="btn btn-primary !py-2 text-sm">Guardar</button>
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}

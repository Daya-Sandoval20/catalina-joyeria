"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitCustomRequest } from "@/app/actions";
import { CATEGORIES, MATERIALS, waLink } from "@/lib/format";
import { WhatsAppIcon } from "./icons";

export default function CustomRequestForm({ whatsapp }: { whatsapp: string }) {
  const [state, action, pending] = useActionState(submitCustomRequest, undefined);

  if (state?.ok)
    return (
      <div className="card p-10 text-center">
        <CheckCircle2 className="text-success mx-auto size-14" />
        <p className="font-display mt-4 text-3xl">¡Encargo recibido!</p>
        <p className="text-stone mt-2">{state.message}</p>
        <a href={waLink(whatsapp, "¡Hola! Acabo de enviar un encargo desde la web 😊")} target="_blank" rel="noopener" className="btn btn-wa mt-6">
          <WhatsAppIcon /> Avisar por WhatsApp
        </a>
      </div>
    );

  return (
    <form action={action} className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
      <div>
        <label className="label" htmlFor="name">Nombre</label>
        <input id="name" name="name" className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="phone">Celular / WhatsApp</label>
        <input id="phone" name="phone" type="tel" className="input" required />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="email">Correo (opcional)</label>
        <input id="email" name="email" type="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="pieceType">¿Qué joya quieres?</label>
        <select id="pieceType" name="pieceType" className="input" required defaultValue="">
          <option value="" disabled>Elige…</option>
          {CATEGORIES.map((c) => <option key={c.value}>{c.label}</option>)}
          <option>Otro</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="material">Material</label>
        <select id="material" name="material" className="input" required defaultValue="">
          <option value="" disabled>Elige…</option>
          {MATERIALS.map((m) => <option key={m}>{m}</option>)}
          <option>No sé, quiero que me recomienden</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">Cuéntanos tu idea</label>
        <textarea id="description" name="description" rows={4} className="input" placeholder="Ej.: Anillo de oro rosado con mis iniciales, talla 6, para un aniversario en marzo" required />
      </div>
      <div>
        <label className="label" htmlFor="budget">Presupuesto aproximado</label>
        <input id="budget" name="budget" className="input" placeholder="S/ 300" />
      </div>
      <div>
        <label className="label" htmlFor="referenceUrl">Foto de referencia (enlace)</label>
        <input id="referenceUrl" name="referenceUrl" type="url" className="input" placeholder="https://instagram.com/p/…" />
      </div>
      {state?.error && <p className="text-danger text-sm sm:col-span-2">{state.error}</p>}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button className="btn btn-primary" disabled={pending}>{pending ? "Enviando…" : "Enviar encargo"}</button>
        <span className="text-stone text-sm">¿Tienes fotos? Mándalas directo por WhatsApp.</span>
      </div>
    </form>
  );
}

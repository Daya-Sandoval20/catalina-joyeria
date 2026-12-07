"use client";

import { useActionState } from "react";
import { saveSettings } from "../actions";
import type { Settings } from "@/lib/settings";

const FIELDS: { key: keyof Settings; label: string; hint?: string; area?: boolean; group: string }[] = [
  { key: "whatsapp", label: "WhatsApp", hint: "Con código de país, ej. 51987654321", group: "Contacto y redes" },
  { key: "email", label: "Correo", group: "Contacto y redes" },
  { key: "instagram", label: "Instagram (enlace)", group: "Contacto y redes" },
  { key: "facebook", label: "Facebook (enlace)", group: "Contacto y redes" },
  { key: "tiktok", label: "TikTok (enlace, opcional)", group: "Contacto y redes" },
  { key: "shipping_lima", label: "Delivery Lima (S/)", group: "Envíos" },
  { key: "shipping_provincia", label: "Envío a provincia (S/)", group: "Envíos" },
  { key: "free_shipping_from", label: "Delivery gratis desde (S/)", hint: "0 para desactivar", group: "Envíos" },
  { key: "shipping_lima_text", label: "Texto delivery Lima", area: true, group: "Envíos" },
  { key: "shipping_provincia_text", label: "Texto envío provincia", area: true, group: "Envíos" },
  { key: "gold_markup_note", label: "Nota bajo el precio del oro", area: true, group: "Precio del oro" },
];

export default function SettingsForm({ s }: { s: Settings }) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  const groups = [...new Set(FIELDS.map((f) => f.group))];
  return (
    <form action={action} className="mt-6 space-y-6">
      {groups.map((g) => (
        <section key={g} className="card grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="font-display text-2xl sm:col-span-2">{g}</h2>
          {FIELDS.filter((f) => f.group === g).map((f) => (
            <div key={f.key} className={f.area ? "sm:col-span-2" : ""}>
              <label className="label" htmlFor={f.key}>{f.label}</label>
              {f.area ? (
                <textarea id={f.key} name={f.key} rows={2} defaultValue={s[f.key]} className="input" />
              ) : (
                <input id={f.key} name={f.key} defaultValue={s[f.key]} className="input" />
              )}
              {f.hint && <p className="text-stone mt-1 text-xs">{f.hint}</p>}
            </div>
          ))}
        </section>
      ))}
      <div className="flex items-center gap-3">
        <button className="btn btn-primary" disabled={pending}>{pending ? "Guardando…" : "Guardar ajustes"}</button>
        {state?.message && <span className="text-success text-sm">{state.message}</span>}
      </div>
    </form>
  );
}

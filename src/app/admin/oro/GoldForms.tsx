"use client";

import { useActionState, useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { refreshGoldFromApi, saveGoldManual, type AdminState } from "../actions";

export default function GoldForms({ usd, fx }: { usd?: number; fx?: number }) {
  const [apiState, setApiState] = useState<AdminState>();
  const [pending, start] = useTransition();
  const [state, action, saving] = useActionState(saveGoldManual, undefined);
  const [u, setU] = useState(usd ?? 0);
  const [f, setF] = useState(fx ?? 3.4);
  const g18 = u && f ? ((u * f) / 31.1034768) * 0.75 : 0;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card p-6">
        <h2 className="font-display text-2xl">Actualizar automáticamente</h2>
        <p className="text-stone mt-1 text-sm">Consulta el precio internacional y el tipo de cambio de hoy.</p>
        <button
          className="btn btn-gold mt-4"
          disabled={pending}
          onClick={() => start(async () => setApiState(await refreshGoldFromApi()))}
        >
          <RefreshCw className={`size-4 ${pending ? "animate-spin" : ""}`} /> Actualizar ahora
        </button>
        {apiState?.message && <p className="text-success mt-3 text-sm">{apiState.message}</p>}
        {apiState?.error && <p className="text-danger mt-3 text-sm">{apiState.error}</p>}
      </div>
      <form action={action} className="card p-6">
        <h2 className="font-display text-2xl">Ingresar a mano</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="usdPerOunce">US$ por onza</label>
            <input id="usdPerOunce" name="usdPerOunce" type="number" step="0.01" className="input" value={u || ""} onChange={(e) => setU(Number(e.target.value))} />
          </div>
          <div>
            <label className="label" htmlFor="usdToPen">Dólar en soles</label>
            <input id="usdToPen" name="usdToPen" type="number" step="0.001" className="input" value={f || ""} onChange={(e) => setF(Number(e.target.value))} />
          </div>
        </div>
        <p className="text-stone mt-2 text-sm">= <b className="text-ink">S/ {g18.toFixed(2)}</b> por gramo de 18k</p>
        <button className="btn btn-primary mt-3" disabled={saving}>Guardar precio</button>
        {state?.message && <p className="text-success mt-2 text-sm">{state.message}</p>}
        {state?.error && <p className="text-danger mt-2 text-sm">{state.error}</p>}
      </form>
    </div>
  );
}

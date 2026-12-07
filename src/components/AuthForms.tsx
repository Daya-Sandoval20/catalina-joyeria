"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "@/app/actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="card space-y-4 p-8">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="email">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" className="input" required />
      </div>
      {state?.error && <p className="text-danger text-sm">{state.error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Ingresando…" : "Ingresar"}</button>
      <p className="text-stone text-center text-sm">
        ¿No tienes cuenta? <Link href="/cuenta/registro" className="text-ink font-semibold underline">Créala aquí</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, undefined);
  return (
    <form action={action} className="card space-y-4 p-8">
      <div>
        <label className="label" htmlFor="name">Nombre</label>
        <input id="name" name="name" autoComplete="name" className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="email">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="phone">Celular (opcional)</label>
        <input id="phone" name="phone" type="tel" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Contraseña (mín. 8 caracteres)</label>
        <input id="password" name="password" type="password" autoComplete="new-password" className="input" required minLength={8} />
      </div>
      {state?.error && <p className="text-danger text-sm">{state.error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Creando…" : "Crear cuenta"}</button>
      <p className="text-stone text-center text-sm">
        ¿Ya tienes cuenta? <Link href="/cuenta/ingresar" className="text-ink font-semibold underline">Ingresa</Link>
      </p>
    </form>
  );
}

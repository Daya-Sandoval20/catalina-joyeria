"use client";

import Link from "next/link";
import { useState } from "react";
import { CreditCard, Lock } from "lucide-react";
import { soles } from "@/lib/format";
import { useCart } from "./cart";
import { WhatsAppIcon } from "./icons";
import ProductImage from "./ProductImage";

type Props = {
  shippingLima: number;
  shippingProvincia: number;
  freeFrom: number;
  mpEnabled: boolean;
  user?: { name: string; email: string } | null;
};

export default function Checkout({ shippingLima, shippingProvincia, freeFrom, mpEnabled, user }: Props) {
  const { items, subtotal, clear } = useCart();
  const [method, setMethod] = useState<"DELIVERY_LIMA" | "ENVIO_PROVINCIA" | "RECOJO">("DELIVERY_LIMA");
  const [pay, setPay] = useState<"MERCADO_PAGO" | "WHATSAPP">(mpEnabled ? "MERCADO_PAGO" : "WHATSAPP");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const ship =
    method === "RECOJO" ? 0 : method === "DELIVERY_LIMA" ? (freeFrom > 0 && subtotal >= freeFrom ? 0 : shippingLima) : shippingProvincia;

  if (!items.length)
    return (
      <div className="py-20 text-center">
        <p className="font-display text-4xl">Tu bolsa está vacía</p>
        <Link href="/catalogo" className="btn btn-primary mt-6">
          Ver catálogo
        </Link>
      </div>
    );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...fd,
        shippingMethod: method,
        paymentMethod: pay,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "No pudimos crear tu pedido");
      setLoading(false);
      return;
    }
    clear();
    window.location.href = data.redirect;
  }

  const opt = (active: boolean) =>
    `flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${active ? "border-ink bg-white shadow-sm" : "border-sand hover:border-stone"}`;

  return (
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-8">
        <section>
          <h2 className="font-display text-2xl">1. Tus datos</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="customerName">Nombre completo</label>
              <input id="customerName" name="customerName" className="input" defaultValue={user?.name} required />
            </div>
            <div>
              <label className="label" htmlFor="customerEmail">Correo</label>
              <input id="customerEmail" name="customerEmail" type="email" className="input" defaultValue={user?.email} required />
            </div>
            <div>
              <label className="label" htmlFor="customerPhone">Celular / WhatsApp</label>
              <input id="customerPhone" name="customerPhone" type="tel" className="input" placeholder="999 999 999" required />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl">2. Entrega</h2>
          <div className="mt-4 grid gap-3">
            {[
              { v: "DELIVERY_LIMA", t: "Delivery en Lima", d: "24–48 h", c: freeFrom > 0 && subtotal >= freeFrom ? 0 : shippingLima },
              { v: "ENVIO_PROVINCIA", t: "Envío a provincia", d: "Olva / Shalom · 2–5 días", c: shippingProvincia },
              { v: "RECOJO", t: "Recojo coordinado", d: "Te escribimos para coordinar", c: 0 },
            ].map((o) => (
              <label key={o.v} className={opt(method === o.v)}>
                <input type="radio" name="ship" className="mt-1 accent-[var(--color-ink)]" checked={method === o.v} onChange={() => setMethod(o.v as typeof method)} />
                <span className="flex-1">
                  <b>{o.t}</b>
                  <span className="text-stone block text-sm">{o.d}</span>
                </span>
                <span className="font-semibold">{o.c === 0 ? "Gratis" : soles(o.c)}</span>
              </label>
            ))}
          </div>
          {method !== "RECOJO" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="address">Dirección</label>
                <input id="address" name="address" className="input" placeholder="Av. / Calle, número, dpto., referencia" required />
              </div>
              <div>
                <label className="label" htmlFor="district">Distrito</label>
                <input id="district" name="district" className="input" />
              </div>
              <div>
                <label className="label" htmlFor="city">{method === "DELIVERY_LIMA" ? "Ciudad" : "Ciudad / Provincia"}</label>
                <input id="city" name="city" className="input" defaultValue={method === "DELIVERY_LIMA" ? "Lima" : ""} />
              </div>
            </div>
          )}
          <div className="mt-4">
            <label className="label" htmlFor="notes">Notas (talla, grabado, regalo…)</label>
            <textarea id="notes" name="notes" rows={2} className="input" />
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl">3. Pago</h2>
          <div className="mt-4 grid gap-3">
            {mpEnabled && (
              <label className={opt(pay === "MERCADO_PAGO")}>
                <input type="radio" name="pay" className="mt-1" checked={pay === "MERCADO_PAGO"} onChange={() => setPay("MERCADO_PAGO")} />
                <span className="flex-1">
                  <b className="flex items-center gap-2"><CreditCard className="size-4" /> Mercado Pago</b>
                  <span className="text-stone block text-sm">Tarjeta de crédito/débito, Yape y más. Pago 100% seguro.</span>
                </span>
              </label>
            )}
            <label className={opt(pay === "WHATSAPP")}>
              <input type="radio" name="pay" className="mt-1" checked={pay === "WHATSAPP"} onChange={() => setPay("WHATSAPP")} />
              <span className="flex-1">
                <b className="flex items-center gap-2"><WhatsAppIcon className="size-4" /> Coordinar por WhatsApp</b>
                <span className="text-stone block text-sm">Separamos tu pedido y te enviamos los datos para Yape, Plin o transferencia.</span>
              </span>
            </label>
          </div>
        </section>
      </div>

      <aside className="card h-fit p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">Resumen</h2>
        <ul className="divide-sand mt-4 divide-y">
          {items.map((i) => (
            <li key={i.productId} className="flex items-center gap-3 py-3">
              <div className="size-14 overflow-hidden rounded-lg">
                <ProductImage src={i.image} alt={i.name} category={i.category} material={i.material} />
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium">{i.name}</p>
                <p className="text-stone">× {i.quantity}</p>
              </div>
              <span className="text-sm font-semibold">{soles(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="border-sand mt-2 space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{soles(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Envío</dt><dd>{ship === 0 ? "Gratis" : soles(ship)}</dd></div>
          <div className="flex justify-between pt-2 text-lg font-semibold"><dt>Total</dt><dd>{soles(subtotal + ship)}</dd></div>
        </dl>
        {error && <p className="bg-danger/10 text-danger mt-4 rounded-xl p-3 text-sm">{error}</p>}
        <button className={`btn mt-5 w-full ${pay === "WHATSAPP" ? "btn-wa" : "btn-primary"}`} disabled={loading}>
          {loading ? "Procesando…" : pay === "MERCADO_PAGO" ? (<><Lock className="size-4" /> Pagar {soles(subtotal + ship)}</>) : "Confirmar pedido"}
        </button>
        <p className="text-stone mt-3 text-center text-xs">Al confirmar aceptas nuestras condiciones de envío y cambio.</p>
      </aside>
    </form>
  );
}

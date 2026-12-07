import type { Metadata } from "next";
import Checkout from "@/components/Checkout";
import { getSettings } from "@/lib/settings";
import { getSession } from "@/lib/auth";
import { mpEnabled } from "@/lib/mercadopago";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CarritoPage() {
  const [s, session] = await Promise.all([getSettings(), getSession()]);
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-5xl">Finalizar compra</h1>
      <div className="mt-8">
        <Checkout
          shippingLima={Number(s.shipping_lima)}
          shippingProvincia={Number(s.shipping_provincia)}
          freeFrom={Number(s.free_shipping_from)}
          mpEnabled={mpEnabled()}
          user={session ? { name: session.name, email: session.email } : null}
        />
      </div>
    </div>
  );
}

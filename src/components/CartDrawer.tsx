"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { soles, waLink } from "@/lib/format";
import { useCart } from "./cart";
import ProductImage from "./ProductImage";
import { WhatsAppIcon } from "./icons";

export default function CartDrawer({ whatsapp }: { whatsapp: string }) {
  const { items, open, setOpen, subtotal, setQty, remove } = useCart();
  if (!open) return null;

  const waText =
    "¡Hola Catalina Joyería! Quisiera pedir:\n" +
    items.map((i) => `• ${i.quantity} × ${i.name} (${soles(i.price)})`).join("\n") +
    `\nSubtotal: ${soles(subtotal)}`;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
      <aside className="bg-ivory absolute inset-y-0 right-0 flex w-[420px] max-w-full flex-col shadow-2xl">
        <div className="border-sand flex items-center justify-between border-b px-6 py-5">
          <h2 className="font-display text-2xl">Tu bolsa</h2>
          <button onClick={() => setOpen(false)} aria-label="Cerrar">
            <X className="size-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-xl">Tu bolsa está vacía</p>
              <Link href="/catalogo" onClick={() => setOpen(false)} className="btn btn-primary mt-6">
                Ver catálogo
              </Link>
            </div>
          ) : (
            <ul className="divide-sand divide-y">
              {items.map((i) => (
                <li key={i.productId} className="flex gap-4 py-4">
                  <div className="size-20 shrink-0 overflow-hidden rounded-xl">
                    <ProductImage src={i.image} alt={i.name} category={i.category} material={i.material} />
                  </div>
                  <div className="flex-1">
                    <Link href={`/producto/${i.slug}`} onClick={() => setOpen(false)} className="font-medium hover:underline">
                      {i.name}
                    </Link>
                    <p className="text-stone text-xs">{i.material}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="border-sand flex items-center rounded-full border">
                        <button className="p-1.5" onClick={() => setQty(i.productId, i.quantity - 1)} aria-label="Menos">
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm">{i.quantity}</span>
                        <button className="p-1.5" onClick={() => setQty(i.productId, i.quantity + 1)} aria-label="Más">
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <span className="font-semibold">{soles(i.price * i.quantity)}</span>
                    </div>
                  </div>
                  <button onClick={() => remove(i.productId)} className="text-stone hover:text-danger self-start" aria-label="Quitar">
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-sand space-y-3 border-t px-6 py-5">
            <div className="flex justify-between text-lg">
              <span>Subtotal</span>
              <span className="font-semibold">{soles(subtotal)}</span>
            </div>
            <p className="text-stone text-xs">El envío se calcula en el siguiente paso.</p>
            <Link href="/carrito" onClick={() => setOpen(false)} className="btn btn-primary w-full">
              Finalizar compra
            </Link>
            <a href={waLink(whatsapp, waText)} target="_blank" rel="noopener" className="btn btn-wa w-full">
              <WhatsAppIcon /> Pedir por WhatsApp
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}

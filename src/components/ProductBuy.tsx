"use client";

import { useState } from "react";
import { Check, Minus, Plus, Share2, ShoppingBag } from "lucide-react";
import { soles, waLink } from "@/lib/format";
import { useCart } from "./cart";
import { WhatsAppIcon } from "./icons";
import ProductImage from "./ProductImage";

type P = {
  id: string;
  slug: string;
  name: string;
  price: number;
  material: string;
  category: string;
  images: string[];
  status: string;
  stock: number;
};

export function Gallery({ p }: { p: P }) {
  const [i, setI] = useState(0);
  const imgs = p.images.length ? p.images : [""];
  return (
    <div>
      <div className="bg-cream aspect-square overflow-hidden rounded-[2rem]">
        <ProductImage src={imgs[i] || null} alt={p.name} category={p.category} material={p.material} className="fade-up" key={i} />
      </div>
      {imgs.length > 1 && (
        <div className="mt-3 flex gap-3">
          {imgs.map((src, k) => (
            <button
              key={k}
              onClick={() => setI(k)}
              className={`size-20 overflow-hidden rounded-xl border-2 ${k === i ? "border-gold" : "border-transparent"}`}
            >
              <ProductImage src={src} alt="" category={p.category} material={p.material} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductBuy({ p, whatsapp }: { p: P; whatsapp: string }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);
  const canBuy = p.status === "DISPONIBLE" && p.stock > 0;

  const url = typeof window !== "undefined" ? window.location.href : "";
  const waMsg =
    p.status === "VENDIDO"
      ? `¡Hola! Vi "${p.name}" (ya vendida) y me gustaría encargar una igual. ${url}`
      : p.status === "A_PEDIDO"
        ? `¡Hola! Quisiera encargar "${p.name}" (${soles(p.price)}). ¿Cuánto demora? ${url}`
        : `¡Hola! Me interesa "${p.name}" (${soles(p.price)}). ${url}`;

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: p.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  };

  return (
    <div className="space-y-3">
      {canBuy && (
        <div className="flex gap-3">
          <div className="border-sand flex items-center rounded-full border bg-white">
            <button className="p-3" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Menos">
              <Minus className="size-4" />
            </button>
            <span className="w-6 text-center">{qty}</span>
            <button className="p-3" onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="Más">
              <Plus className="size-4" />
            </button>
          </div>
          <button
            className="btn btn-primary flex-1"
            onClick={() =>
              add(
                {
                  productId: p.id,
                  slug: p.slug,
                  name: p.name,
                  price: p.price,
                  material: p.material,
                  category: p.category,
                  image: p.images[0],
                  maxQty: p.stock,
                },
                qty,
              )
            }
          >
            <ShoppingBag className="size-4" /> Agregar a la bolsa
          </button>
        </div>
      )}
      <a href={waLink(whatsapp, waMsg)} target="_blank" rel="noopener" className="btn btn-wa w-full">
        <WhatsAppIcon />
        {p.status === "VENDIDO" ? "Encargar una igual" : p.status === "A_PEDIDO" ? "Encargar por WhatsApp" : "Consultar por WhatsApp"}
      </a>
      <button onClick={share} className="text-stone hover:text-ink mx-auto flex items-center gap-2 py-1 text-sm">
        {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
        {copied ? "Enlace copiado" : "Compartir esta joya"}
      </button>
    </div>
  );
}

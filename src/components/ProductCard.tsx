"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { soles } from "@/lib/format";
import { useCart } from "./cart";
import ProductImage from "./ProductImage";
import { StockBadge, Stars } from "./ui";

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  material: string;
  category: string;
  images: string[];
  status: string;
  stock: number;
  collectionName?: string;
  rating?: number;
  reviewCount?: number;
};

export default function ProductCard({ p, index = 0 }: { p: CardProduct; index?: number }) {
  const { add } = useCart();
  const canBuy = p.status === "DISPONIBLE" && p.stock > 0;
  return (
    <article className="group fade-up" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <Link href={`/producto/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-cream">
        <ProductImage
          src={p.images[0]}
          alt={p.name}
          category={p.category}
          material={p.material}
          seed={index}
          className={`transition duration-700 group-hover:scale-105 ${p.status === "VENDIDO" ? "opacity-60 grayscale-[40%]" : ""}`}
        />
        <div className="absolute top-3 left-3">
          <StockBadge status={p.status} stock={p.stock} />
        </div>
      </Link>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-stone text-[11px] tracking-wider uppercase">{p.material}</p>
          <Link href={`/producto/${p.slug}`} className="font-display block truncate text-xl leading-tight hover:underline">
            {p.name}
          </Link>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-semibold">{soles(p.price)}</span>
            {!!p.reviewCount && (
              <span className="text-stone flex items-center gap-1 text-xs">
                <Stars value={p.rating ?? 0} size={11} /> ({p.reviewCount})
              </span>
            )}
          </div>
        </div>
        {canBuy && (
          <button
            onClick={() =>
              add({
                productId: p.id,
                slug: p.slug,
                name: p.name,
                price: p.price,
                material: p.material,
                category: p.category,
                image: p.images[0],
                maxQty: p.stock,
              })
            }
            className="hover:bg-ink hover:text-ivory border-sand grid size-10 shrink-0 place-items-center rounded-full border transition"
            aria-label={`Agregar ${p.name} a la bolsa`}
          >
            <ShoppingBag className="size-4" />
          </button>
        )}
      </div>
    </article>
  );
}

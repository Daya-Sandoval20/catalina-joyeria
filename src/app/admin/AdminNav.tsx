"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coins, Gem, LayoutDashboard, MessageSquareQuote, PenTool, Settings, ShoppingCart } from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Resumen", Icon: LayoutDashboard },
  { href: "/admin/pedidos", label: "Pedidos", Icon: ShoppingCart, badge: "pedidos" },
  { href: "/admin/productos", label: "Joyas y stock", Icon: Gem },
  { href: "/admin/encargos", label: "Encargos", Icon: PenTool, badge: "encargos" },
  { href: "/admin/resenas", label: "Reseñas", Icon: MessageSquareQuote, badge: "resenas" },
  { href: "/admin/oro", label: "Precio del oro", Icon: Coins },
  { href: "/admin/ajustes", label: "Ajustes", Icon: Settings },
];

export default function AdminNav({ badges }: { badges: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3">
      {ITEMS.map(({ href, label, Icon, badge }) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        const n = badge ? badges[badge] : 0;
        return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
              active ? "bg-ivory/10 text-ivory" : "text-ivory/65 hover:bg-ivory/5 hover:text-ivory"
            }`}
          >
            <Icon className="size-4" />
            {label}
            {n > 0 && <span className="bg-gold ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold text-ink">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

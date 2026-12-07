"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "./cart";
import CartDrawer from "./CartDrawer";

const NAV = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo?coleccion=oro-18k", label: "Oro 18k" },
  { href: "/catalogo?coleccion=plata", label: "Plata" },
  { href: "/catalogo?coleccion=pulseras-tejidas", label: "Tejidas & Murano" },
  { href: "/encargos", label: "Joyas a pedido" },
  { href: "/precio-del-oro", label: "Precio del oro" },
];

export default function Header({ isLogged, isAdmin, whatsapp }: { isLogged: boolean; isAdmin: boolean; whatsapp: string }) {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <div className="bg-ink text-ivory overflow-hidden text-[11px] tracking-[0.18em] uppercase">
        <div className="marquee flex w-max gap-12 py-2 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-12">
              <span>✦ Hecho a mano en el Perú</span>
              <span>✦ Delivery en Lima y envíos a todo el país</span>
              <span>✦ Oro 18k · Plata 950 · Tejidos · Murano</span>
              <span>✦ ¿No encuentras lo que buscas? Te lo hacemos</span>
              <span>✦ Paga seguro con Mercado Pago o Yape</span>
            </div>
          ))}
        </div>
      </div>
      <header
        className={`sticky top-0 z-40 transition-all ${scrolled ? "bg-ivory/90 shadow-[0_1px_0_var(--color-sand)] backdrop-blur" : "bg-ivory"}`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:h-20 sm:px-6">
          <button className="lg:hidden" onClick={() => setMenu(true)} aria-label="Abrir menú">
            <Menu className="size-6" />
          </button>
          <Link href="/" className="flex flex-col leading-none">
            <span className="font-display text-2xl font-semibold sm:text-3xl">Catalina</span>
            <span className="text-[9px] tracking-[0.42em] text-gold-dark uppercase">Joyería</span>
          </Link>
          <nav className="ml-8 hidden items-center gap-6 text-sm lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-gold-dark relative py-1 transition-colors">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Link href="/catalogo#buscar" className="rounded-full p-2 hover:bg-cream" aria-label="Buscar">
              <Search className="size-5" />
            </Link>
            <Link
              href={isAdmin ? "/admin" : isLogged ? "/cuenta" : "/cuenta/ingresar"}
              className="rounded-full p-2 hover:bg-cream"
              aria-label="Mi cuenta"
            >
              <User className="size-5" />
            </Link>
            <button onClick={() => setOpen(true)} className="relative rounded-full p-2 hover:bg-cream" aria-label="Ver carrito">
              <ShoppingBag className="size-5" />
              {count > 0 && (
                <span className="bg-gold absolute -top-0.5 -right-0.5 grid size-5 place-items-center rounded-full text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMenu(false)} />
          <div className="bg-ivory fade-up absolute inset-y-0 left-0 flex w-80 max-w-[85%] flex-col p-6">
            <button onClick={() => setMenu(false)} className="self-end" aria-label="Cerrar menú">
              <X className="size-6" />
            </button>
            <nav className="mt-6 flex flex-col gap-1">
              {[{ href: "/", label: "Inicio" }, ...NAV, { href: "/envios", label: "Envíos y delivery" }, { href: "/materiales", label: "Materiales" }, { href: "/nosotros", label: "Nosotros" }].map(
                (n) => (
                  <Link key={n.href} href={n.href} className="font-display border-sand border-b py-3 text-2xl">
                    {n.label}
                  </Link>
                ),
              )}
            </nav>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener"
              className="btn btn-wa mt-auto"
            >
              Escríbenos por WhatsApp
            </a>
          </div>
        </div>
      )}
      <CartDrawer whatsapp={whatsapp} />
    </>
  );
}

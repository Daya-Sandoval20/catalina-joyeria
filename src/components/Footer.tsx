import Link from "next/link";
import type { Settings } from "@/lib/settings";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./icons";

export function SocialLinks({ s, className = "" }: { s: Settings; className?: string }) {
  const links = [
    { href: `https://wa.me/${s.whatsapp}`, label: "WhatsApp", Icon: WhatsAppIcon },
    { href: s.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: s.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: s.tiktok, label: "TikTok", Icon: TikTokIcon },
  ].filter((l) => l.href);
  return (
    <div className={`flex gap-3 ${className}`}>
      {links.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener"
          aria-label={label}
          className="grid size-11 place-items-center rounded-full border border-current/25 transition hover:scale-110 hover:border-current"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}

export default function Footer({ s }: { s: Settings }) {
  return (
    <footer className="bg-ink text-ivory mt-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="font-display text-3xl">Catalina</p>
          <p className="text-gold-light text-[10px] tracking-[0.42em] uppercase">Joyería</p>
          <p className="mt-4 text-sm text-ivory/70">
            Joyería familiar: oro 18k y plata trabajados en taller, pulseras tejidas y de Murano hechas a mano.
          </p>
          <SocialLinks s={s} className="mt-6" />
        </div>
        <div>
          <p className="eyebrow !text-gold-light">Tienda</p>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            <li><Link href="/catalogo">Todo el catálogo</Link></li>
            <li><Link href="/catalogo?coleccion=oro-18k">Oro 18k</Link></li>
            <li><Link href="/catalogo?coleccion=plata">Plata 950</Link></li>
            <li><Link href="/catalogo?coleccion=pulseras-tejidas">Pulseras tejidas</Link></li>
            <li><Link href="/catalogo?coleccion=murano">Murano</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow !text-gold-light">Ayuda</p>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            <li><Link href="/encargos">Joyas a pedido</Link></li>
            <li><Link href="/envios">Envíos y delivery</Link></li>
            <li><Link href="/materiales">Materiales y cuidados</Link></li>
            <li><Link href="/precio-del-oro">Precio del oro hoy</Link></li>
            <li><Link href="/nosotros">Nosotros</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow !text-gold-light">Contacto</p>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            <li>WhatsApp: +{s.whatsapp}</li>
            <li>{s.email}</li>
            <li>Pagos: Mercado Pago · Yape · Plin · Transferencia</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10 py-6 text-center text-xs text-ivory/50">
        © {new Date().getFullYear()} Catalina Joyería · Hecho con cariño en el Perú
      </div>
    </footer>
  );
}

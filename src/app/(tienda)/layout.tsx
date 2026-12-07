import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/cart";
import { WhatsAppIcon } from "@/components/icons";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { waLink } from "@/lib/format";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [s, session] = await Promise.all([getSettings(), getSession()]);
  return (
    <CartProvider>
      <Header isLogged={!!session} isAdmin={session?.role === "ADMIN"} whatsapp={s.whatsapp} />
      <main>{children}</main>
      <Footer s={s} />
      <a
        href={waLink(s.whatsapp, "¡Hola Catalina Joyería! Quisiera información sobre sus joyas.")}
        target="_blank"
        rel="noopener"
        aria-label="Escríbenos por WhatsApp"
        className="fixed right-5 bottom-5 z-30 grid size-14 place-items-center rounded-full bg-[#1f9d55] text-white shadow-xl transition hover:scale-110"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-[#1f9d55] opacity-20" />
        <WhatsAppIcon className="relative size-7" />
      </a>
    </CartProvider>
  );
}

import type { Metadata } from "next";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: "Catalina Joyería · Oro 18k, plata y pulseras hechas a mano",
    template: "%s · Catalina Joyería",
  },
  description:
    "Joyería familiar en Perú: aretes, collares, pulseras, brazaletes y anillos en oro 18k y plata 950, más pulseras tejidas y de Murano. Hacemos joyas a pedido. Envíos a todo el Perú.",
  keywords: ["joyería", "oro 18k", "plata 950", "pulseras tejidas", "murano", "joyas a pedido", "Lima", "Perú"],
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "Catalina Joyería",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

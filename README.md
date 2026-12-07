# 💍 Catalina Joyería

Tienda online de joyería familiar: **oro 18k, plata 950, pulseras tejidas y Murano**.
Los clientes ven las joyas, su stock y reseñas, compran con **Mercado Pago** o coordinan por **WhatsApp**, y piden **joyas a medida**. La familia lo gestiona todo desde un **panel admin** con ventas y ganancias.

## ✨ Qué incluye

**Tienda (vista cliente)**
- Inicio con colecciones, joyas destacadas, precio del oro del día, reseñas y redes sociales
- Catálogo con búsqueda y filtros por colección, tipo de joya, material, disponibilidad y precio
- Cada joya muestra **En stock / A pedido / Vendido** (lo vendido se queda visible para mostrar el trabajo, con botón "Encargar una igual")
- Ficha de producto con galería, detalles (material, peso), compartir, WhatsApp con mensaje prellenado y **reseñas con estrellas**
- Bolsa de compras y checkout: delivery Lima, envío a provincia o recojo → **Mercado Pago** (tarjeta, Yape…) o **pedido por WhatsApp**
- **Joyas a pedido**: formulario de encargos personalizados
- Páginas de **envíos y delivery**, **materiales y cuidados**, **nosotros** y **precio del oro** (18k y 24k en soles, con historial y gráfico)
- Botón flotante de WhatsApp, enlaces a Instagram, Facebook y TikTok
- Cuentas de cliente (registro, ver sus pedidos)
- SEO para Google: sitemap, robots, metadatos y datos estructurados de producto

**Panel admin (`/admin`)**
- Resumen: ventas y **ganancias** del mes e históricas, gráfico de 6 meses, ventas por colección, poco stock
- Joyas: crear / editar / eliminar, subir fotos, precio y **costo** (para calcular la ganancia), cambiar stock rápido desde la lista
- Pedidos: cambiar estado (pendiente → pagado → en preparación → enviado → entregado). Al pagarse se **descuenta el stock solo**
- Encargos a medida, moderación de reseñas, precio del oro (automático o manual) y ajustes (WhatsApp, redes, costos de envío)

## 🧱 Tecnología

- **Frontend + backend:** Next.js 15 (App Router, Server Actions, API routes) + React 19 + Tailwind CSS 4
- **Base de datos:** PostgreSQL con Drizzle ORM
- **Pagos:** Mercado Pago Checkout Pro (con webhook que confirma el pago)
- **Precio del oro:** gold-api.com + open.er-api.com (gratis, sin clave), actualizado cada día por Vercel Cron
- **Fotos:** Vercel Blob

## 🚀 Ponerla en internet (gratis)

1. **Base de datos:** crea una en [neon.tech](https://neon.tech) (gratis) y copia la cadena de conexión.
2. **Vercel:** entra a [vercel.com](https://vercel.com) con tu GitHub → *Add New Project* → elige este repositorio.
3. En *Environment Variables* copia las de `.env.example` con tus valores.
4. *Deploy*. Luego, desde tu computadora (una sola vez):
   ```bash
   npm install
   cp .env.example .env   # pon la DATABASE_URL de Neon
   npm run db:push        # crea las tablas
   npm run db:seed        # colecciones, joyas de ejemplo y usuario admin
   ```
5. En Vercel → *Storage* → crea un **Blob** y conéctalo al proyecto (para subir fotos).
6. **Mercado Pago:** en el [panel de desarrolladores](https://www.mercadopago.com.pe/developers/panel) crea una aplicación, copia el *Access Token* a `MP_ACCESS_TOKEN` y configura el webhook a `https://TU-DOMINIO/api/mercadopago/webhook` (evento *Pagos*).
7. **Google:** registra tu dominio en [Google Search Console](https://search.google.com/search-console) y envía `https://TU-DOMINIO/sitemap.xml`.

Entra a `/cuenta/ingresar` con `ADMIN_EMAIL` / `ADMIN_PASSWORD` y llegarás al panel. Cambia la contraseña de ejemplo antes de publicar.

## 💻 Desarrollo local

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed -- --demo   # --demo agrega pedidos y reseñas DE PRUEBA (no usar en producción)
npm run dev                 # http://localhost:3000
```

## ✏️ Para personalizar

- Historia de la familia: `src/app/(tienda)/nosotros/page.tsx`
- Colecciones y joyas iniciales: `scripts/seed.ts`
- Colores y tipografías: `src/app/globals.css`
- WhatsApp, redes y envíos: desde el panel → **Ajustes**

Las joyas sin foto muestran una ilustración automática según su tipo y material; reemplázalas por fotos reales desde el panel.

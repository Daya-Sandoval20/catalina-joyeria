/**
 * Carga inicial: colecciones, productos de ejemplo, usuario admin y precio del oro.
 *   npm run db:seed           → datos base (seguro para producción)
 *   npm run db:seed -- --demo → además pedidos y reseñas DE PRUEBA (solo desarrollo)
 */
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { computeGrams } from "../src/lib/gold";

const demo = process.argv.includes("--demo");

const COLLECTIONS = [
  {
    slug: "oro-18k",
    name: "Oro 18k",
    maker: "Taller de joyería",
    sortOrder: 1,
    description: "Piezas en oro amarillo, blanco y rosado de 18 kilates, trabajadas a mano en nuestro taller.",
  },
  {
    slug: "plata",
    name: "Plata 950",
    maker: "Taller de joyería",
    sortOrder: 2,
    description: "Plata peruana de ley 950: brillo noble, liviana y perfecta para el día a día.",
  },
  {
    slug: "pulseras-tejidas",
    name: "Pulseras tejidas",
    maker: "Línea artesanal",
    sortOrder: 3,
    description: "Tejidas a mano nudo por nudo con hilo encerado, con dijes y detalles en plata.",
  },
  {
    slug: "murano",
    name: "Murano",
    maker: "Línea artesanal",
    sortOrder: 4,
    description: "Cuentas de cristal de Murano de colores, combinadas en piezas alegres y únicas.",
  },
];

type P = {
  name: string;
  c: string;
  category: string;
  material: string;
  weight?: number;
  price: number;
  cost: number;
  stock: number;
  status?: "DISPONIBLE" | "A_PEDIDO" | "VENDIDO";
  featured?: boolean;
  description: string;
};

const PRODUCTS: P[] = [
  { name: "Argollas clásicas", c: "oro-18k", category: "aretes", material: "Oro amarillo 18k", weight: 2.1, price: 890, cost: 720, stock: 3, featured: true, description: "Argollas lisas de 18 mm, cierre a presión. Un básico que dura toda la vida." },
  { name: "Cadena Rolo fina", c: "oro-18k", category: "collares", material: "Oro amarillo 18k", weight: 3.4, price: 1390, cost: 1150, stock: 2, featured: true, description: "Cadena tejido rolo de 45 cm con broche reforzado. Ideal para llevar dijes." },
  { name: "Anillo solitario", c: "oro-18k", category: "anillos", material: "Oro blanco 18k", weight: 2.8, price: 1250, cost: 980, stock: 1, featured: true, description: "Anillo de oro blanco con circón central talla brillante. Tallas 5 a 9 a pedido." },
  { name: "Esclava Media Caña", c: "oro-18k", category: "brazaletes", material: "Oro amarillo 18k", weight: 6.5, price: 2690, cost: 2250, stock: 0, status: "VENDIDO", description: "Esclava rígida de media caña con bisagra. Pieza única, ya vendida: podemos hacerte una igual." },
  { name: "Dije Corazón", c: "oro-18k", category: "dijes", material: "Oro rosado 18k", weight: 1.2, price: 520, cost: 410, stock: 4, description: "Corazón calado en oro rosado. Se puede grabar una inicial." },
  { name: "Pulsera Cartier", c: "oro-18k", category: "pulseras", material: "Oro amarillo 18k", weight: 4.2, price: 1690, cost: 1380, stock: 0, status: "A_PEDIDO", description: "Eslabones tipo cartier, 19 cm. Se confecciona en 7–10 días." },
  { name: "Topos de perla", c: "plata", category: "aretes", material: "Plata 950", weight: 1.5, price: 65, cost: 28, stock: 12, featured: true, description: "Perlas de río de 6 mm sobre base de plata 950." },
  { name: "Collar Luna", c: "plata", category: "collares", material: "Plata 950", weight: 4.0, price: 120, cost: 52, stock: 6, description: "Dije de media luna martillada con cadena de 42 cm." },
  { name: "Brazalete abierto trenzado", c: "plata", category: "brazaletes", material: "Plata 950", weight: 9.0, price: 180, cost: 85, stock: 3, description: "Brazalete ajustable de alambres trenzados a mano." },
  { name: "Anillo de cintas", c: "plata", category: "anillos", material: "Plata 950", weight: 3.0, price: 85, cost: 35, stock: 0, status: "VENDIDO", description: "Tres aros entrelazados. Agotado por ahora." },
  { name: "Tobillera de bolitas", c: "plata", category: "tobilleras", material: "Plata 925", weight: 2.5, price: 70, cost: 30, stock: 8, description: "Cadena fina con bolitas, regulable de 22 a 25 cm." },
  { name: "Pulsera Macramé Sol", c: "pulseras-tejidas", category: "pulseras", material: "Hilo encerado", price: 35, cost: 9, stock: 15, featured: true, description: "Tejido macramé con dije de sol en plata. Ajustable con nudo corredizo." },
  { name: "Pulsera de la amistad (par)", c: "pulseras-tejidas", category: "pulseras", material: "Hilo encerado", price: 45, cost: 12, stock: 10, description: "Dos pulseras a juego. Elige los colores y te las tejemos." },
  { name: "Pulsera con inicial", c: "pulseras-tejidas", category: "pulseras", material: "Hilo encerado", price: 40, cost: 11, stock: 0, status: "A_PEDIDO", description: "Personalizada con tu inicial en plata. Lista en 3 días." },
  { name: "Pulsera Murano Mar", c: "murano", category: "pulseras", material: "Cristal de Murano", price: 55, cost: 18, stock: 7, featured: true, description: "Cuentas de Murano en azules y turquesa con separadores de plata." },
  { name: "Aretes gota Murano", c: "murano", category: "aretes", material: "Cristal de Murano", price: 48, cost: 15, stock: 5, description: "Gotas de cristal de Murano con ganchos de plata 950." },
  { name: "Collar Murano Atardecer", c: "murano", category: "collares", material: "Cristal de Murano", price: 75, cost: 25, stock: 0, status: "VENDIDO", description: "Degradado de naranjas y rosas. Vendido; podemos tejer uno similar." },
];

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  // Colecciones
  const colIds: Record<string, string> = {};
  for (const c of COLLECTIONS) {
    const [row] = await db
      .insert(schema.collections)
      .values(c)
      .onConflictDoUpdate({ target: schema.collections.slug, set: c })
      .returning();
    colIds[c.slug] = row.id;
  }

  // Productos
  for (const p of PRODUCTS) {
    const values = {
      slug: slugify(p.name),
      name: p.name,
      description: p.description,
      category: p.category,
      material: p.material,
      karat: p.material.includes("18k") ? 18 : null,
      weightGrams: p.weight ?? null,
      price: p.price,
      cost: p.cost,
      stock: p.stock,
      status: p.status ?? (p.stock > 0 ? "DISPONIBLE" : "VENDIDO"),
      featured: p.featured ?? false,
      collectionId: colIds[p.c],
    } as const;
    await db.insert(schema.products).values(values).onConflictDoNothing({ target: schema.products.slug });
  }

  // Admin
  const email = process.env.ADMIN_EMAIL || "admin@catalinajoyeria.pe";
  const password = process.env.ADMIN_PASSWORD || "cambia-esta-clave";
  const existing = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!existing.length) {
    await db.insert(schema.users).values({
      name: "Catalina",
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: "ADMIN",
    });
    console.log(`Admin creado: ${email}`);
  }

  // Precio del oro: un punto inicial (luego lo actualiza el cron diario o el admin)
  const anyGold = await db.select().from(schema.goldPrices).limit(1);
  if (!anyGold.length) {
    const days = demo ? 90 : 1;
    let usd = 4050;
    for (let i = days - 1; i >= 0; i--) {
      usd = usd * (1 + (Math.random() - 0.47) * 0.018);
      const fx = 3.38 + (Math.random() - 0.5) * 0.04;
      await db.insert(schema.goldPrices).values({
        date: new Date(Date.now() - i * 86400_000),
        usdPerOunce: Math.round(usd * 100) / 100,
        usdToPen: Math.round(fx * 1000) / 1000,
        ...computeGrams(usd, fx),
        source: demo ? "demo" : "manual",
      });
    }
  }

  if (demo) await seedDemo();
  console.log("Seed completo ✔");
  process.exit(0);
}

/** Datos ficticios para probar el panel. NO usar en producción. */
async function seedDemo() {
  const prods = await db.select().from(schema.products);
  const sample = [
    { name: "Cliente de prueba 1", rating: 5, comment: "[DEMO] Reseña de prueba para ver el diseño." },
    { name: "Cliente de prueba 2", rating: 4, comment: "[DEMO] Otra reseña de prueba." },
  ];
  for (const p of prods.slice(0, 6))
    for (const r of sample)
      await db.insert(schema.reviews).values({ productId: p.id, authorName: r.name, rating: r.rating, comment: r.comment, approved: true });

  const statuses = ["PAGADO", "ENTREGADO", "ENVIADO", "PENDIENTE", "EN_PREPARACION"] as const;
  for (let i = 0; i < 24; i++) {
    const p = prods[i % prods.length];
    const qty = 1 + (i % 2);
    const date = new Date(Date.now() - (i * 7 + 1) * 86400_000);
    const status = statuses[i % statuses.length];
    const [o] = await db
      .insert(schema.orders)
      .values({
        code: `DEMO-${1000 + i}`,
        customerName: `Cliente de prueba ${i + 1}`,
        customerEmail: `demo${i}@ejemplo.com`,
        customerPhone: "999000000",
        shippingMethod: "DELIVERY_LIMA",
        shippingCost: 10,
        subtotal: p.price * qty,
        total: p.price * qty + 10,
        costTotal: p.cost * qty,
        status,
        paymentMethod: i % 3 ? "MERCADO_PAGO" : "WHATSAPP",
        paidAt: status === "PENDIENTE" ? null : date,
        createdAt: date,
      })
      .returning();
    await db.insert(schema.orderItems).values({ orderId: o.id, productId: p.id, name: p.name, price: p.price, cost: p.cost, quantity: qty });
  }
  await db.insert(schema.customRequests).values({
    name: "Cliente de prueba",
    phone: "999000000",
    pieceType: "Anillo",
    material: "Oro amarillo 18k",
    description: "[DEMO] Anillo de compromiso con iniciales grabadas.",
    budget: "S/ 1,500",
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

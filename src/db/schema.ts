// Catalina Joyería — modelo de datos (PostgreSQL + Drizzle ORM)
import { relations } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

export const roleEnum = pgEnum("role", ["ADMIN", "CUSTOMER"]);
/** DISPONIBLE: hay stock · A_PEDIDO: se confecciona bajo pedido · VENDIDO: agotado / pieza única vendida */
export const stockStatusEnum = pgEnum("stock_status", ["DISPONIBLE", "A_PEDIDO", "VENDIDO"]);
export const orderStatusEnum = pgEnum("order_status", [
  "PENDIENTE",
  "PAGADO",
  "EN_PREPARACION",
  "ENVIADO",
  "ENTREGADO",
  "CANCELADO",
]);
export const paymentMethodEnum = pgEnum("payment_method", ["MERCADO_PAGO", "WHATSAPP"]);
export const shippingMethodEnum = pgEnum("shipping_method", [
  "DELIVERY_LIMA",
  "ENVIO_PROVINCIA",
  "RECOJO",
]);
export const requestStatusEnum = pgEnum("request_status", [
  "NUEVO",
  "COTIZADO",
  "EN_CONFECCION",
  "ENTREGADO",
  "DESCARTADO",
]);

export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").default("CUSTOMER").notNull(),
  createdAt: createdAt(),
});

/** Colecciones: Oro 18k, Plata 950, Pulseras tejidas, Murano… */
export const collections = pgTable("collections", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  maker: text("maker").notNull(), // quién la hace
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const products = pgTable(
  "products",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    category: text("category").notNull(), // aretes, pulseras, collares, brazaletes, anillos, dijes, tobilleras
    material: text("material").notNull(),
    karat: integer("karat"),
    weightGrams: doublePrecision("weight_grams"),
    price: doublePrecision("price").notNull(), // soles
    cost: doublePrecision("cost").default(0).notNull(), // para calcular ganancias
    stock: integer("stock").default(1).notNull(),
    status: stockStatusEnum("status").default("DISPONIBLE").notNull(),
    featured: boolean("featured").default(false).notNull(),
    images: text("images").array().default([]).notNull(),
    collectionId: text("collection_id")
      .notNull()
      .references(() => collections.id),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("products_collection_idx").on(t.collectionId), index("products_category_idx").on(t.category)],
);

export const orders = pgTable("orders", {
  id: id(),
  code: text("code").notNull().unique(),
  userId: text("user_id").references(() => users.id),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  address: text("address"),
  district: text("district"),
  city: text("city"),
  notes: text("notes"),
  shippingMethod: shippingMethodEnum("shipping_method").notNull(),
  shippingCost: doublePrecision("shipping_cost").notNull(),
  subtotal: doublePrecision("subtotal").notNull(),
  total: doublePrecision("total").notNull(),
  costTotal: doublePrecision("cost_total").default(0).notNull(),
  status: orderStatusEnum("status").default("PENDIENTE").notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  mpPreferenceId: text("mp_preference_id"),
  mpPaymentId: text("mp_payment_id"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const orderItems = pgTable("order_items", {
  id: id(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
  name: text("name").notNull(),
  price: doublePrecision("price").notNull(),
  cost: doublePrecision("cost").notNull(),
  quantity: integer("quantity").notNull(),
});

export const reviews = pgTable("reviews", {
  id: id(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id),
  authorName: text("author_name").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  approved: boolean("approved").default(false).notNull(),
  createdAt: createdAt(),
});

/** Encargos: joyas a medida */
export const customRequests = pgTable("custom_requests", {
  id: id(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  pieceType: text("piece_type").notNull(),
  material: text("material").notNull(),
  description: text("description").notNull(),
  budget: text("budget"),
  referenceUrl: text("reference_url"),
  status: requestStatusEnum("status").default("NUEVO").notNull(),
  adminNotes: text("admin_notes"),
  createdAt: createdAt(),
});

/** Historial del precio del oro */
export const goldPrices = pgTable("gold_prices", {
  id: id(),
  date: timestamp("date", { withTimezone: true }).defaultNow().notNull(),
  usdPerOunce: doublePrecision("usd_per_ounce").notNull(),
  usdToPen: doublePrecision("usd_to_pen").notNull(),
  penPerGram24k: doublePrecision("pen_per_gram_24k").notNull(),
  penPerGram18k: doublePrecision("pen_per_gram_18k").notNull(),
  source: text("source").notNull(), // api | manual
});

/** Ajustes editables desde el panel */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const collectionsRelations = relations(collections, ({ many }) => ({ products: many(products) }));
export const productsRelations = relations(products, ({ one, many }) => ({
  collection: one(collections, { fields: [products.collectionId], references: [collections.id] }),
  reviews: many(reviews),
}));
export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  user: one(users, { fields: [orders.userId], references: [users.id] }),
}));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));
export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, { fields: [reviews.productId], references: [products.id] }),
}));

export type Product = typeof products.$inferSelect;
export type Collection = typeof collections.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Review = typeof reviews.$inferSelect;

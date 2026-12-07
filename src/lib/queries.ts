import { and, asc, avg, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { CardProduct } from "@/components/ProductCard";

const { products, collections, reviews } = schema;

export type ProductFilters = {
  coleccion?: string;
  categoria?: string;
  material?: string;
  estado?: string;
  q?: string;
  orden?: string;
};

const ratingSq = () =>
  db
    .select({
      productId: reviews.productId,
      rating: avg(reviews.rating).mapWith(Number).as("rating"),
      reviewCount: count(reviews.id).as("review_count"),
    })
    .from(reviews)
    .where(eq(reviews.approved, true))
    .groupBy(reviews.productId)
    .as("r");

export async function listProducts(f: ProductFilters = {}, limit = 200): Promise<CardProduct[]> {
  const r = ratingSq();
  const where = and(
    f.coleccion ? eq(collections.slug, f.coleccion) : undefined,
    f.categoria ? eq(products.category, f.categoria) : undefined,
    f.material ? ilike(products.material, `%${f.material}%`) : undefined,
    f.estado ? eq(products.status, f.estado as "DISPONIBLE") : undefined,
    f.q
      ? or(
          ilike(products.name, `%${f.q}%`),
          ilike(products.description, `%${f.q}%`),
          ilike(products.material, `%${f.q}%`),
          ilike(products.category, `%${f.q}%`),
        )
      : undefined,
  );
  const order =
    f.orden === "precio-asc"
      ? [asc(products.price)]
      : f.orden === "precio-desc"
        ? [desc(products.price)]
        : f.orden === "valoradas"
          ? [desc(sql`coalesce(${r.rating}, 0)`)]
          : // por defecto: disponibles primero, luego más nuevas
            [sql`case ${products.status} when 'DISPONIBLE' then 0 when 'A_PEDIDO' then 1 else 2 end`, desc(products.createdAt)];

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      price: products.price,
      material: products.material,
      category: products.category,
      images: products.images,
      status: products.status,
      stock: products.stock,
      collectionName: collections.name,
      rating: r.rating,
      reviewCount: r.reviewCount,
    })
    .from(products)
    .innerJoin(collections, eq(products.collectionId, collections.id))
    .leftJoin(r, eq(r.productId, products.id))
    .where(where)
    .orderBy(...order)
    .limit(limit);
  return rows.map((x) => ({ ...x, rating: x.rating ?? 0, reviewCount: Number(x.reviewCount ?? 0) }));
}

export async function listFeatured() {
  const flagged = await db.select({ id: products.id }).from(products).where(eq(products.featured, true));
  const ids = new Set(flagged.map((f) => f.id));
  const all = (await listProducts({}, 200)).filter((p) => p.status !== "VENDIDO");
  // primero las marcadas como destacadas, luego el resto
  return [...all.filter((p) => ids.has(p.id)), ...all.filter((p) => !ids.has(p.id))].slice(0, 8);
}

export async function getCollections() {
  const rows = await db
    .select({
      id: collections.id,
      slug: collections.slug,
      name: collections.name,
      description: collections.description,
      maker: collections.maker,
      total: count(products.id),
    })
    .from(collections)
    .leftJoin(products, eq(products.collectionId, collections.id))
    .groupBy(collections.id)
    .orderBy(asc(collections.sortOrder));
  return rows;
}

export async function getProductBySlug(slug: string) {
  return db.query.products.findFirst({
    where: eq(products.slug, slug),
    with: {
      collection: true,
      reviews: { where: eq(reviews.approved, true), orderBy: desc(reviews.createdAt) },
    },
  });
}

export async function latestReviews(limit = 6) {
  return db
    .select({
      id: reviews.id,
      authorName: reviews.authorName,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      productName: products.name,
      productSlug: products.slug,
    })
    .from(reviews)
    .innerJoin(products, eq(products.id, reviews.productId))
    .where(eq(reviews.approved, true))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);
}

export async function stockSummary() {
  const rows = await db
    .select({ status: products.status, n: count() })
    .from(products)
    .groupBy(products.status);
  return Object.fromEntries(rows.map((r) => [r.status, r.n])) as Record<string, number>;
}

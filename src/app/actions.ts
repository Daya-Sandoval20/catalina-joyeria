"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { createSession, destroySession, getSession } from "@/lib/auth";

export type FormState = { ok?: boolean; error?: string; message?: string } | undefined;

/* ---------- Reseñas ---------- */
const reviewSchema = z.object({
  productId: z.string().min(1),
  slug: z.string().min(1),
  authorName: z.string().trim().min(2, "Escribe tu nombre").max(60),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Cuéntanos un poco más").max(800),
});

export async function submitReview(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = reviewSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const s = await getSession();
  await db.insert(schema.reviews).values({
    productId: parsed.data.productId,
    authorName: parsed.data.authorName,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    userId: s?.uid,
    approved: false, // la publica el admin
  });
  return { ok: true, message: "¡Gracias! Tu reseña se publicará cuando la revisemos." };
}

/* ---------- Encargos ---------- */
const requestSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre"),
  phone: z.string().trim().min(6, "Escribe un celular válido"),
  email: z.string().trim().email("Correo inválido").optional().or(z.literal("")),
  pieceType: z.string().min(1, "Elige el tipo de joya"),
  material: z.string().min(1, "Elige el material"),
  description: z.string().trim().min(10, "Describe un poco más tu idea"),
  budget: z.string().optional(),
  referenceUrl: z.string().url("Enlace inválido").optional().or(z.literal("")),
});

export async function submitCustomRequest(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = requestSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  await db.insert(schema.customRequests).values({
    ...d,
    email: d.email || null,
    referenceUrl: d.referenceUrl || null,
    budget: d.budget || null,
  });
  return { ok: true, message: "¡Recibimos tu encargo! Te escribiremos por WhatsApp con la cotización." };
}

/* ---------- Cuenta ---------- */
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  password: z.string().min(1, "Escribe tu contraseña"),
  next: z.string().optional(),
});

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, parsed.data.email));
  if (!u || !(await bcrypt.compare(parsed.data.password, u.passwordHash)))
    return { error: "Correo o contraseña incorrectos" };
  await createSession({ uid: u.id, name: u.name, email: u.email, role: u.role });
  const next = parsed.data.next?.startsWith("/") ? parsed.data.next : u.role === "ADMIN" ? "/admin" : "/cuenta";
  redirect(next);
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre"),
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  phone: z.string().trim().optional(),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const exists = await db.select().from(schema.users).where(eq(schema.users.email, parsed.data.email));
  if (exists.length) return { error: "Ya existe una cuenta con ese correo" };
  const [u] = await db
    .insert(schema.users)
    .values({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
    })
    .returning();
  await createSession({ uid: u.id, name: u.name, email: u.email, role: u.role });
  redirect("/cuenta");
}

export async function logout() {
  await destroySession();
  revalidatePath("/");
  redirect("/");
}

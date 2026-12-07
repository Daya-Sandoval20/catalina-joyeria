import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSession } from "@/lib/auth";

const MAX = 6 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/**
 * Sube fotos de joyas.
 * - En producción (Vercel) usa Vercel Blob si existe BLOB_READ_WRITE_TOKEN.
 * - En local las guarda en /public/uploads.
 */
export async function POST(req: Request) {
  const s = await getSession();
  if (s?.role !== "ADMIN") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Archivo inválido" }, { status: 400 });
  if (!TYPES.includes(file.type)) return NextResponse.json({ error: "Usa JPG, PNG o WEBP" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Máximo 6 MB por foto" }, { status: 400 });

  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const name = `joyas/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(name, file, { access: "public" });
    return NextResponse.json({ url: blob.url });
  }
  if (process.env.VERCEL) {
    return NextResponse.json({ error: "Configura Vercel Blob (BLOB_READ_WRITE_TOKEN) para subir fotos, o pega un enlace." }, { status: 500 });
  }
  const dir = path.join(process.cwd(), "public", "uploads", "joyas");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(process.cwd(), "public", "uploads", name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/uploads/${name}` });
}

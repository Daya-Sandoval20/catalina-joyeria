import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getPayment, mpEnabled } from "@/lib/mercadopago";
import { markOrderPaid } from "@/lib/orders";

/** Verifica la firma x-signature de Mercado Pago (si configuraste MP_WEBHOOK_SECRET). */
function validSignature(req: Request, dataId: string) {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return true;
  const sig = req.headers.get("x-signature") ?? "";
  const reqId = req.headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(sig.split(",").map((p) => p.trim().split("=") as [string, string]));
  const manifest = `id:${dataId.toLowerCase()};request-id:${reqId};ts:${parts.ts};`;
  const hmac = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  return parts.v1 && crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(parts.v1));
}

export async function POST(req: Request) {
  if (!mpEnabled()) return NextResponse.json({ ok: true });
  const url = new URL(req.url);
  const json = await req.json().catch(() => ({}));
  const type = json.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const dataId = String(json.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");
  if (type !== "payment" || !dataId) return NextResponse.json({ ok: true });
  if (!validSignature(req, dataId)) return NextResponse.json({ error: "firma inválida" }, { status: 401 });

  // Nunca confiamos en el cuerpo del webhook: consultamos el pago directamente a Mercado Pago
  const payment = await getPayment(dataId);
  const orderId = payment.external_reference;
  if (!orderId) return NextResponse.json({ ok: true });

  if (payment.status === "approved") {
    const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, orderId));
    if (o && Math.abs((payment.transaction_amount ?? 0) - o.total) < 0.01) await markOrderPaid(orderId, dataId);
  } else if (payment.status === "rejected" || payment.status === "cancelled") {
    await db.update(schema.orders).set({ mpPaymentId: dataId }).where(eq(schema.orders.id, orderId));
  }
  return NextResponse.json({ ok: true });
}

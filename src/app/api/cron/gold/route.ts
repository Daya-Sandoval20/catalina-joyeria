import { NextResponse } from "next/server";
import { fetchLiveGold, saveGoldPrice } from "@/lib/gold";

/** Lo llama Vercel Cron cada día (ver vercel.json). Protegido con CRON_SECRET. */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`)
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  try {
    const g = await fetchLiveGold();
    const row = await saveGoldPrice(g.usdPerOunce, g.usdToPen, "api");
    return NextResponse.json({ ok: true, penPerGram18k: row.penPerGram18k });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}

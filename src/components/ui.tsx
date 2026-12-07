import { Star } from "lucide-react";
import { STOCK_LABEL } from "@/lib/format";

export function StockBadge({ status, stock }: { status: string; stock?: number }) {
  const styles: Record<string, string> = {
    DISPONIBLE: "bg-success/10 text-success",
    A_PEDIDO: "bg-gold/15 text-gold-dark",
    VENDIDO: "bg-ink/80 text-ivory",
  };
  const low = status === "DISPONIBLE" && stock !== undefined && stock > 0 && stock <= 2;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[status]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {low ? `Últimas ${stock}` : STOCK_LABEL[status]}
    </span>
  );
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex text-gold" aria-label={`${value.toFixed(1)} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} width={size} height={size} fill={i <= Math.round(value) ? "currentColor" : "none"} strokeWidth={1.5} />
      ))}
    </span>
  );
}

export function SectionTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">{title}</h2>
      {children && <p className="mt-4 text-stone">{children}</p>}
    </div>
  );
}

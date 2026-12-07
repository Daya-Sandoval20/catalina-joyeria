"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { CATEGORIES, MATERIALS } from "@/lib/format";

type Col = { slug: string; name: string };

export default function CatalogFilters({ collections }: { collections: Col[] }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [pending, start] = useTransition();

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => router.push(`${path}?${next.toString()}`, { scroll: false }));
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if ((sp.get("q") ?? "") !== q) set("q", q || null);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const chip = (active: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${
      active ? "bg-ink text-ivory border-ink" : "border-sand bg-white hover:border-ink"
    }`;
  const any = ["coleccion", "categoria", "material", "estado", "q"].some((k) => sp.get(k));

  return (
    <div className={`space-y-4 ${pending ? "opacity-70" : ""}`} id="buscar">
      <div className="relative">
        <Search className="text-stone absolute top-1/2 left-4 size-5 -translate-y-1/2" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Busca aretes, oro blanco, murano…"
          className="input !rounded-full !py-3.5 !pl-12"
          aria-label="Buscar joyas"
        />
      </div>
      <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1">
        <button className={chip(!sp.get("coleccion"))} onClick={() => set("coleccion", null)}>
          Todas
        </button>
        {collections.map((c) => (
          <button key={c.slug} className={chip(sp.get("coleccion") === c.slug)} onClick={() => set("coleccion", c.slug)}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <select className="input" value={sp.get("categoria") ?? ""} onChange={(e) => set("categoria", e.target.value || null)} aria-label="Tipo">
          <option value="">Todo tipo de joya</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <select className="input" value={sp.get("material") ?? ""} onChange={(e) => set("material", e.target.value || null)} aria-label="Material">
          <option value="">Todo material</option>
          {MATERIALS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select className="input" value={sp.get("estado") ?? ""} onChange={(e) => set("estado", e.target.value || null)} aria-label="Disponibilidad">
          <option value="">Toda disponibilidad</option>
          <option value="DISPONIBLE">En stock</option>
          <option value="A_PEDIDO">A pedido</option>
          <option value="VENDIDO">Ya vendidas</option>
        </select>
        <select className="input" value={sp.get("orden") ?? ""} onChange={(e) => set("orden", e.target.value || null)} aria-label="Ordenar">
          <option value="">Destacadas</option>
          <option value="precio-asc">Precio: menor a mayor</option>
          <option value="precio-desc">Precio: mayor a menor</option>
          <option value="valoradas">Mejor valoradas</option>
        </select>
      </div>
      {any && (
        <button
          onClick={() => {
            setQ("");
            start(() => router.push(path, { scroll: false }));
          }}
          className="text-stone inline-flex items-center gap-1 text-sm hover:underline"
        >
          <X className="size-4" /> Limpiar filtros
        </button>
      )}
    </div>
  );
}

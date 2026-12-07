"use client";

import { useActionState, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { saveProduct } from "../actions";
import { CATEGORIES, MATERIALS, soles } from "@/lib/format";
import ProductImage from "@/components/ProductImage";
import type { Collection, Product } from "@/db/schema";

export default function ProductForm({ product, collections }: { product?: Product; collections: Collection[] }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [price, setPrice] = useState(product?.price ?? 0);
  const [cost, setCost] = useState(product?.cost ?? 0);
  const [material, setMaterial] = useState(product?.material ?? MATERIALS[0]);
  const [category, setCategory] = useState(product?.category ?? "aretes");
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const [url, setUrl] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setUploadErr("");
    for (const f of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", f);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) setImages((p) => [...p, data.url]);
      else setUploadErr(data.error ?? "No se pudo subir la imagen");
    }
    setUploading(false);
  }

  const margin = price > 0 ? ((price - cost) / price) * 100 : 0;

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="images" value={images.join("\n")} />

      <div className="card space-y-4 p-6">
        <div>
          <label className="label" htmlFor="name">Nombre</label>
          <input id="name" name="name" className="input" defaultValue={product?.name} required />
        </div>
        <div>
          <label className="label" htmlFor="description">Descripción</label>
          <textarea id="description" name="description" rows={4} className="input" defaultValue={product?.description} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="collectionId">Colección</label>
            <select id="collectionId" name="collectionId" className="input" defaultValue={product?.collectionId} required>
              {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="category">Tipo</label>
            <select id="category" name="category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="material">Material</label>
            <select id="material" name="material" className="input" value={material} onChange={(e) => setMaterial(e.target.value)}>
              {MATERIALS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="price">Precio de venta (S/)</label>
            <input id="price" name="price" type="number" step="0.01" min="0" className="input" value={price || ""} onChange={(e) => setPrice(Number(e.target.value))} required />
          </div>
          <div>
            <label className="label" htmlFor="cost">Costo (S/) · privado</label>
            <input id="cost" name="cost" type="number" step="0.01" min="0" className="input" value={cost || ""} onChange={(e) => setCost(Number(e.target.value))} />
          </div>
          <div>
            <label className="label" htmlFor="weightGrams">Peso (g)</label>
            <input id="weightGrams" name="weightGrams" type="number" step="0.01" min="0" className="input" defaultValue={product?.weightGrams ?? ""} />
          </div>
        </div>
        <p className="bg-cream rounded-xl px-4 py-3 text-sm">
          Ganancia por pieza: <b className="text-success">{soles(price - cost)}</b> · margen {margin.toFixed(0)}%
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="stock">Unidades en stock</label>
            <input id="stock" name="stock" type="number" min="0" className="input" defaultValue={product?.stock ?? 1} required />
          </div>
          <div>
            <label className="label" htmlFor="status">Estado</label>
            <select id="status" name="status" className="input" defaultValue={product?.status ?? "DISPONIBLE"}>
              <option value="DISPONIBLE">En stock</option>
              <option value="A_PEDIDO">A pedido</option>
              <option value="VENDIDO">Vendido / agotado</option>
            </select>
          </div>
          <label className="flex items-end gap-2 pb-3 text-sm">
            <input type="checkbox" name="featured" defaultChecked={product?.featured} className="size-4 accent-[var(--color-gold)]" />
            Destacar en inicio
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card p-6">
          <p className="label">Fotos</p>
          <div className="grid grid-cols-3 gap-3">
            {images.map((src, i) => (
              <div key={src + i} className="relative aspect-square overflow-hidden rounded-xl">
                <ProductImage src={src} alt="" category={category} material={material} />
                <button type="button" onClick={() => setImages(images.filter((_, k) => k !== i))} className="bg-ink/70 absolute top-1 right-1 rounded-full p-1 text-white" aria-label="Quitar foto">
                  <X className="size-3" />
                </button>
                {i === 0 && <span className="bg-ink/70 absolute bottom-1 left-1 rounded px-1.5 text-[10px] text-white">Portada</span>}
              </div>
            ))}
            <label className="border-sand text-stone hover:border-gold grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed text-center text-xs">
              {uploading ? <Loader2 className="size-5 animate-spin" /> : <span><ImagePlus className="mx-auto size-5" />Subir</span>}
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
            </label>
          </div>
          {uploadErr && <p className="text-danger mt-2 text-xs">{uploadErr}</p>}
          <div className="mt-3 flex gap-2">
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…o pega el enlace de una foto" className="input !py-2 text-sm" />
            <button type="button" className="btn btn-outline !px-3 !py-2 text-sm" onClick={() => { if (url) { setImages([...images, url]); setUrl(""); } }}>Añadir</button>
          </div>
          {!images.length && (
            <div className="mt-4">
              <p className="text-stone mb-2 text-xs">Sin fotos se mostrará esta ilustración:</p>
              <div className="w-28 overflow-hidden rounded-xl"><ProductImage alt="" category={category} material={material} /></div>
            </div>
          )}
        </div>
        {state?.error && <p className="bg-danger/10 text-danger rounded-xl p-3 text-sm">{state.error}</p>}
        <button className="btn btn-primary w-full" disabled={pending || uploading}>{pending ? "Guardando…" : "Guardar joya"}</button>
      </div>
    </form>
  );
}

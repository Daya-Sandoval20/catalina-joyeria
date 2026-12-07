"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReview } from "@/app/actions";

export default function ReviewForm({ productId, slug, defaultName }: { productId: string; slug: string; defaultName?: string }) {
  const [state, action, pending] = useActionState(submitReview, undefined);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);

  if (state?.ok) return <p className="card bg-success/5 text-success p-5 text-sm font-medium">{state.message}</p>;

  return (
    <form action={action} className="card space-y-4 p-6">
      <h3 className="font-display text-2xl">Deja tu reseña</h3>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            type="button"
            key={i}
            onClick={() => setRating(i)}
            onMouseEnter={() => setHover(i)}
            aria-label={`${i} estrellas`}
            className="text-gold transition hover:scale-110"
          >
            <Star className="size-7" fill={i <= (hover || rating) ? "currentColor" : "none"} strokeWidth={1.4} />
          </button>
        ))}
      </div>
      <div>
        <label className="label" htmlFor="authorName">Tu nombre</label>
        <input id="authorName" name="authorName" defaultValue={defaultName} className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="comment">Tu opinión</label>
        <textarea id="comment" name="comment" rows={3} className="input" placeholder="¿Qué te pareció la joya?" required />
      </div>
      {state?.error && <p className="text-danger text-sm">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Enviando…" : "Publicar reseña"}
      </button>
    </form>
  );
}

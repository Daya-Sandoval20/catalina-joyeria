import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <p className="eyebrow">Error 404</p>
        <h1 className="font-display mt-3 text-6xl">Esta joya se perdió</h1>
        <p className="text-stone mt-3">La página que buscas no existe o fue movida.</p>
        <Link href="/catalogo" className="btn btn-primary mt-8">Ver catálogo</Link>
      </div>
    </div>
  );
}

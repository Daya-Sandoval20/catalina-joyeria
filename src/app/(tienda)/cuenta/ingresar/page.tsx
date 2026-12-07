import { LoginForm } from "@/components/AuthForms";

export const metadata = { title: "Ingresar", robots: { index: false } };

export default async function IngresarPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-display text-center text-5xl">Hola de nuevo</h1>
      <p className="text-stone mt-2 mb-8 text-center">Ingresa para ver tus pedidos y reseñas.</p>
      <LoginForm next={next} />
    </div>
  );
}

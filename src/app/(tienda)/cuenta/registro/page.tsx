import { RegisterForm } from "@/components/AuthForms";

export const metadata = { title: "Crear cuenta", robots: { index: false } };

export default function RegistroPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-display text-center text-5xl">Crea tu cuenta</h1>
      <p className="text-stone mt-2 mb-8 text-center">Sigue tus pedidos y compra más rápido.</p>
      <RegisterForm />
    </div>
  );
}

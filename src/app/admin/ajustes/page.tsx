import { getSettings } from "@/lib/settings";
import { mpEnabled } from "@/lib/mercadopago";
import SettingsForm from "./SettingsForm";

export default async function AdminAjustes() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-4xl">Ajustes</h1>
      <p className="text-stone text-sm">Contacto, redes sociales y costos de envío que se muestran en la tienda.</p>
      <div className={`mt-5 rounded-xl px-4 py-3 text-sm ${mpEnabled() ? "bg-success/10 text-success" : "bg-gold/15 text-gold-dark"}`}>
        Mercado Pago: {mpEnabled() ? "conectado ✔" : "no configurado — los pedidos se coordinan por WhatsApp. Agrega MP_ACCESS_TOKEN en las variables de entorno."}
      </div>
      <SettingsForm s={s} />
    </div>
  );
}

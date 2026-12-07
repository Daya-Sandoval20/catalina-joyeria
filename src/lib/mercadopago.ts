import "server-only";
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";

export const mpEnabled = () => Boolean(process.env.MP_ACCESS_TOKEN);

const client = () => new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! });

export async function createPreference(order: {
  id: string;
  code: string;
  customerEmail: string;
  customerName: string;
  shippingCost: number;
  items: { productId: string; name: string; price: number; quantity: number }[];
}) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const items = order.items.map((i) => ({
    id: i.productId,
    title: i.name,
    quantity: i.quantity,
    unit_price: i.price,
    currency_id: "PEN",
  }));
  if (order.shippingCost > 0)
    items.push({ id: "envio", title: "Envío", quantity: 1, unit_price: order.shippingCost, currency_id: "PEN" });

  const pref = await new Preference(client()).create({
    body: {
      items,
      payer: { email: order.customerEmail, name: order.customerName },
      external_reference: order.id,
      statement_descriptor: "CATALINA JOYERIA",
      back_urls: {
        success: `${site}/pedido/${order.code}?pago=ok`,
        pending: `${site}/pedido/${order.code}?pago=pendiente`,
        failure: `${site}/pedido/${order.code}?pago=error`,
      },
      auto_return: site.startsWith("https") ? "approved" : undefined,
      notification_url: site.startsWith("https") ? `${site}/api/mercadopago/webhook` : undefined,
    },
  });
  return pref;
}

export async function getPayment(id: string) {
  return new Payment(client()).get({ id });
}

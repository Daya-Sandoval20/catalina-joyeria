export const soles = (n: number) =>
  new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", minimumFractionDigits: 2 }).format(n);

export const fecha = (d: Date | string) =>
  new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(d));

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const CATEGORIES = [
  { value: "aretes", label: "Aretes" },
  { value: "pulseras", label: "Pulseras" },
  { value: "collares", label: "Collares" },
  { value: "brazaletes", label: "Brazaletes" },
  { value: "anillos", label: "Anillos" },
  { value: "dijes", label: "Dijes" },
  { value: "tobilleras", label: "Tobilleras" },
] as const;

export const MATERIALS = [
  "Oro amarillo 18k",
  "Oro blanco 18k",
  "Oro rosado 18k",
  "Plata 950",
  "Plata 925",
  "Hilo encerado",
  "Cristal de Murano",
] as const;

export const STOCK_LABEL: Record<string, string> = {
  DISPONIBLE: "En stock",
  A_PEDIDO: "A pedido",
  VENDIDO: "Vendido",
};

export const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDIENTE: "Pendiente de pago",
  PAGADO: "Pagado",
  EN_PREPARACION: "En preparación",
  ENVIADO: "Enviado",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};

export const SHIPPING_LABEL: Record<string, string> = {
  DELIVERY_LIMA: "Delivery en Lima",
  ENVIO_PROVINCIA: "Envío a provincia",
  RECOJO: "Recojo coordinado",
};

export const REQUEST_STATUS_LABEL: Record<string, string> = {
  NUEVO: "Nuevo",
  COTIZADO: "Cotizado",
  EN_CONFECCION: "En confección",
  ENTREGADO: "Entregado",
  DESCARTADO: "Descartado",
};

/** Enlace de WhatsApp con mensaje prellenado */
export const waLink = (phone: string, text: string) =>
  `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

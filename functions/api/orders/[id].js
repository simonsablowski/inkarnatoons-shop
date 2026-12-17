// GET  /api/orders/:id?t=token          Bestellübersicht für die Käuferin oder den Käufer
// GET  /api/orders/:id?t=token&doc=invoice   Daten für die Rechnung (Link in der Bestellbestätigung)
// POST /api/orders/:id?t=token {action:"cancel"}  abgebrochene Zahlung: Reservierung sofort freigeben
import { getOrder, releaseOrder } from "../../_lib/orders.js";
import { json, error, safeEqual } from "../../_lib/http.js";
import { config } from "../../_lib/config.js";

function invoice(o) {
  if (!o.invoice_number || !["paid", "shipped"].includes(o.status)) return error("invoice_unavailable", 404);
  const { _hinweis, ...seller } = config.seller;
  return json({
    ok: true,
    order: {
      id: o.id, invoice_number: o.invoice_number, language: o.language, currency: o.currency, country: o.country,
      created_at: o.created_at, paid_at: o.paid_at, payment_method: o.payment_method,
      customer_name: o.customer_name, shipping_address: o.shipping_address,
      shipping_cents: o.shipping_cents, total_cents: o.total_cents,
      items: o.items.map((i) => ({ name: i.name, variant_label: i.variant_label, sku: i.sku, quantity: i.quantity, unit_cents: i.unit_cents })),
    },
    seller,
    tax: { mode: config.tax.mode, ratePercent: config.tax.ratePercent },
  });
}

async function load(request, env, id) {
  const token = new URL(request.url).searchParams.get("t") || "";
  const order = await getOrder(env.DB, id);
  if (!order || !(await safeEqual(token, order.token))) return null;
  return order;
}

export async function onRequestGet({ request, env, params }) {
  const o = await load(request, env, params.id);
  if (!o) return error("not_found", 404);
  if (new URL(request.url).searchParams.get("doc") === "invoice") return invoice(o);
  return json({
    ok: true,
    order: {
      id: o.id, status: o.status, currency: o.currency, country: o.country, subtotalCents: o.subtotal_cents,
      shippingCents: o.shipping_cents, totalCents: o.total_cents, tracking: o.tracking, zone: o.shipping_zone,
      items: o.items.map((i) => ({ name: i.name, variantLabel: i.variant_label, qty: i.quantity, unitCents: i.unit_cents })),
    },
  });
}

export async function onRequestPost({ request, env, params }) {
  const o = await load(request, env, params.id);
  if (!o) return error("not_found", 404);
  const body = await request.json().catch(() => ({}));
  if (body.action !== "cancel") return error("invalid_action");
  // Die Stripe-Sitzung läuft von selbst ab; eine späte Zahlung würde der Webhook trotzdem verbuchen.
  const released = await releaseOrder(env.DB, o.id, "cancelled");
  return json({ ok: true, released });
}

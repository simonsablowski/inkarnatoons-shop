// E-Mail-Versand über Resend (https://resend.com). Ohne RESEND_API_KEY werden
// die Mails nur ins Log geschrieben, damit lokal alles funktioniert.
import { config } from "./config.js";
import { escapeHtml as e } from "./http.js";
import { cancellationHtml } from "./cancellation.js";

async function send(env, { to, subject, html, replyTo }) {
  if (!to) return { skipped: "no_recipient" };
  if (!env.RESEND_API_KEY) {
    console.log(`[mail:dry-run] to=${to} subject=${subject}`);
    return { skipped: "no_api_key" };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html, reply_to: replyTo }),
  });
  if (!res.ok) console.error("[mail] failed", res.status, await res.text());
  return { ok: res.ok };
}

const T = {
  de: {
    confirmSubject: (id) => `Deine Bestellung ${id} im ${config.shopName}`,
    hello: (n) => (n ? `Hallo ${n},` : "Hallo,"),
    confirmIntro: "vielen Dank für deine Bestellung. Die Zahlung ist eingegangen. Wir melden uns, sobald das Paket unterwegs ist.",
    shippedSubject: (id) => `Deine Bestellung ${id} ist unterwegs`,
    shippedIntro: "dein Paket ist auf dem Weg zu dir.",
    tracking: "Sendungsnummer",
    order: "Bestellnummer", subtotal: "Zwischensumme", shipping: "Versand", total: "Gesamt", shipTo: "Lieferadresse", fursona: "Dein Fursona",
    customs: "Bei Lieferungen in Länder außerhalb der EU können Zölle und Einfuhrabgaben anfallen. Diese trägt die Empfängerin oder der Empfänger.",
    link: "Bestellübersicht ansehen", invoice: "Rechnung ansehen", questions: "Bei Fragen antworte einfach auf diese E-Mail.",
  },
  en: {
    confirmSubject: (id) => `Your order ${id} at the ${config.shopName}`,
    hello: (n) => (n ? `Hello ${n},` : "Hello,"),
    confirmIntro: "thank you for your order. We have received your payment and will let you know when the parcel is on its way.",
    shippedSubject: (id) => `Your order ${id} is on its way`,
    shippedIntro: "your parcel is on its way to you.",
    tracking: "Tracking number",
    order: "Order number", subtotal: "Subtotal", shipping: "Shipping", total: "Total", shipTo: "Delivery address", fursona: "Your fursona",
    customs: "For deliveries to countries outside the EU, customs duties and import taxes may apply. These are paid by the recipient.",
    link: "View order summary", invoice: "View invoice", questions: "If you have questions, reply to this email.",
  },
};

const money = (cents, l, currency) => new Intl.NumberFormat(l === "de" ? "de-DE" : "en-GB", { style: "currency", currency }).format(cents / 100);

function addressLines(order) {
  let a = null;
  try { a = order.shipping_address ? JSON.parse(order.shipping_address) : null; } catch { /* leer */ }
  if (!a) return [];
  return [order.customer_name, a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.country === "DE" ? null : a.state, a.country].filter(Boolean);
}

// Gestaltung wie im Shop: Schwarz, Weiß und das eine Rot, keine Rundungen, keine Schatten.
// Das Logo ist weiß auf transparent, daher der schwarze Kopf. Ohne Bilder erscheint der Name als Text.
const RED = "#e2001a";

function layout(env, l, inner) {
  const s = config.seller;
  const legal = l === "de" ? "Impressum" : "Legal notice";
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"></head>
  <body style="margin:0;background:#ffffff;font-family:Figtree,Helvetica,Arial,sans-serif;color:#000000">
  <div style="max-width:600px;margin:0 auto">
  <div style="background:#000000;padding:22px 24px"><a href="${env.PUBLIC_URL}" style="text-decoration:none"><img src="${env.PUBLIC_URL}/img/marke/logo.png" alt="${e(config.shopName)}" width="240" style="display:block;border:0;height:auto;max-width:100%;color:#ffffff;font-size:20px;font-weight:bold"></a></div>
  <div style="padding:28px 24px;font-size:16px;line-height:1.5">${inner}</div>
  <div style="border-top:2px solid #000000;padding:16px 24px;font-size:12px;line-height:1.5">${e(s.name)} · ${e(s.street)} · ${e(s.zip)} ${e(s.city)} · <a href="${env.PUBLIC_URL}/legal.html#impressum" style="color:${RED}">${legal}</a></div>
  </div></body></html>`;
}

function itemsTable(order, t, l) {
  const rows = order.items
    .map((i) => `<tr><td style="padding:6px 0">${i.quantity} × ${e(i.name)}${i.variant_label ? ` (${e(i.variant_label)})` : ""}</td>
      <td style="padding:6px 0;text-align:right;white-space:nowrap">${money(i.unit_cents * i.quantity, l, order.currency)}</td></tr>`)
    .join("");
  const sum = (label, cents, bold) => `<tr><td style="padding:6px 0;${bold ? "font-weight:bold;border-top:2px solid #000000" : ""}">${label}</td>
      <td style="padding:6px 0;text-align:right;${bold ? "font-weight:bold;border-top:2px solid #000000" : ""}">${money(cents, l, order.currency)}</td></tr>`;
  return `<table style="width:100%;border-collapse:collapse;font-size:15px">${rows}
    ${sum(t.subtotal, order.subtotal_cents)}${sum(t.shipping, order.shipping_cents)}${sum(t.total, order.total_cents, true)}</table>`;
}

function orderLink(env, order, t, l) {
  return `<p style="margin:24px 0"><a href="${env.PUBLIC_URL}/success.html?order=${order.id}&t=${order.token}&lang=${l}" style="display:inline-block;background:${RED};color:#ffffff;padding:12px 20px;font-weight:bold;text-decoration:none">${t.link}</a></p>`;
}

function invoiceLink(env, order, t) {
  if (!order.invoice_number) return "";
  return `<p style="margin:24px 0"><a href="${env.PUBLIC_URL}/print.html?order=${order.id}&t=${order.token}&doc=invoice" style="display:inline-block;border:2px solid #000000;color:#000000;padding:10px 18px;font-weight:bold;text-decoration:none">${t.invoice}</a></p>`;
}

function shippingNotice(order, l) {
  const n = config.shippingNotice;
  if (!n || !(Date.parse(order.created_at) < Date.parse(n.until))) return "";
  return `<p><strong>${e(n[l])}</strong></p>`;
}

export function sendOrderConfirmation(env, order) {
  const l = order.language === "de" ? "de" : "en";
  const t = T[l];
  const addr = addressLines(order).map(e).join("<br>");
  const html = layout(env, l, `<p>${e(t.hello(order.customer_name))}</p><p>${t.confirmIntro}</p>${shippingNotice(order, l)}
    <p><strong>${t.order}:</strong> ${e(order.id)}${order.fursona ? `<br><strong>${t.fursona}:</strong> ${e(order.fursona)}` : ""}</p>
    ${itemsTable(order, t, l)}
    ${addr ? `<p><strong>${t.shipTo}</strong><br>${addr}</p>` : ""}
    ${order.shipping_zone === "de" || order.shipping_zone === "eu" ? "" : `<p style="font-size:13px">${t.customs}</p>`}
    ${orderLink(env, order, t, l)}${invoiceLink(env, order, t)}<p>${t.questions}</p>${cancellationHtml(l)}`);
  return send(env, { to: order.email, subject: t.confirmSubject(order.id), html, replyTo: env.SHOP_EMAIL });
}

export function sendShippedNotice(env, order) {
  const l = order.language === "de" ? "de" : "en";
  const t = T[l];
  const html = layout(env, l, `<p>${e(t.hello(order.customer_name))}</p><p>${t.shippedIntro}</p>
    <p><strong>${t.order}:</strong> ${e(order.id)}</p>
    ${order.tracking ? `<p><strong>${t.tracking}:</strong> ${e(order.tracking)}</p>` : ""}
    ${orderLink(env, order, t, l)}<p>${t.questions}</p>`);
  return send(env, { to: order.email, subject: t.shippedSubject(order.id), html, replyTo: env.SHOP_EMAIL });
}

export function sendShopNotification(env, order) {
  const t = T.de;
  const addr = addressLines(order).map(e).join("<br>");
  const html = layout(env, "de", `<p>Neue bezahlte Bestellung <strong>${e(order.id)}</strong></p>
    ${order.fursona ? `<p><strong>Fursona für den Gruß:</strong> ${e(order.fursona)}</p>` : ""}
    ${itemsTable(order, t, "de")}
    <p><strong>Lieferadresse</strong><br>${addr || "(fehlt)"}</p>
    <p>${e(order.email || "")}${order.phone ? `<br>${e(order.phone)}` : ""}</p>
    <p>Gewicht inkl. Verpackung: ${order.weight_g} g · Zahlung: ${e(order.payment_method || "–")}</p>
    <p style="margin:24px 0"><a href="${env.PUBLIC_URL}/admin.html" style="display:inline-block;background:${RED};color:#ffffff;padding:12px 20px;font-weight:bold;text-decoration:none">Zur Verwaltung</a></p>`);
  return send(env, { to: env.SHOP_EMAIL, subject: `Neue Bestellung ${order.id}`, html, replyTo: order.email });
}

// ---------- Widerrufsfunktion (§ 356a BGB) ----------
const W = {
  de: {
    subject: "Eingangsbestätigung deines Widerrufs", intro: "wir bestätigen, dass deine folgende Widerrufserklärung bei uns eingegangen ist:",
    statement: "Hiermit widerrufe ich den Vertrag.", name: "Name", order: "Bestellung", email: "E-Mail", details: "Betrifft", received: "Eingegangen am",
    next: "Wir prüfen den Widerruf und melden uns bei dir. Bitte sende die Ware innerhalb von vierzehn Tagen zurück. Bei Fragen antworte einfach auf diese E-Mail.",
  },
  en: {
    subject: "Confirmation of receipt of your withdrawal", intro: "we confirm that we have received the following declaration of withdrawal:",
    statement: "I hereby withdraw from the contract.", name: "Name", order: "Order", email: "Email", details: "Concerns", received: "Received on",
    next: "We will check the withdrawal and get back to you. Please return the goods within fourteen days. If you have questions, reply to this email.",
  },
};
const receivedAt = (iso, l) => new Intl.DateTimeFormat(l === "de" ? "de-DE" : "en-GB", { dateStyle: "long", timeStyle: "medium", timeZone: "Europe/Berlin" }).format(new Date(iso));

function declaration(w, t, l) {
  const rows = [[t.name, w.name], [t.order, w.order_ref], [t.email, w.email], ...(w.details ? [[t.details, w.details]] : []), [t.received, `${receivedAt(w.created_at, l)} (Europe/Berlin)`]];
  return `<p><strong>${t.statement}</strong></p><p>${rows.map(([k, v]) => `<strong>${k}:</strong> ${e(v).replace(/\n/g, "<br>")}`).join("<br>")}</p>`;
}

export function sendWithdrawalReceipt(env, w) {
  const l = w.language === "de" ? "de" : "en";
  const t = W[l];
  const html = layout(env, l, `<p>${e(T[l].hello(w.name))}</p><p>${t.intro}</p>${declaration(w, t, l)}<p>${t.next}</p>`);
  return send(env, { to: w.email, subject: t.subject, html, replyTo: env.SHOP_EMAIL });
}

export function sendWithdrawalNotification(env, w) {
  const t = W.de;
  const hint = !w.order_id ? "Die Angabe passt zu keiner Bestellnummer, bitte von Hand zuordnen."
    : w.ownOrder ? "" : "Achtung: Die E-Mail-Adresse weicht von der in der Bestellung ab.";
  const html = layout(env, "de", `<p>Ein Widerruf ist eingegangen.</p>${declaration(w, t, "de")}
    ${hint ? `<p><strong>${hint}</strong></p>` : ""}
    ${w.mailSent ? "" : "<p><strong>Die Eingangsbestätigung konnte nicht verschickt werden. Bitte von Hand bestätigen.</strong></p>"}
    <p>Bestellung, Bestand und Zahlung wurden nicht verändert. Erstattung in Stripe und Stornierung in der Verwaltung bitte von Hand.</p>
    <p style="margin:24px 0"><a href="${env.PUBLIC_URL}/admin.html" style="display:inline-block;background:${RED};color:#ffffff;padding:12px 20px;font-weight:bold;text-decoration:none">Zur Verwaltung</a></p>`);
  return send(env, { to: env.SHOP_EMAIL, subject: `Widerruf eingegangen: ${w.order_id || w.name}`, html, replyTo: w.email });
}

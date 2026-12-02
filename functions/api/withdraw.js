// POST /api/withdraw { name, order, email, details, lang }
// Widerrufsfunktion nach § 356a BGB: nimmt die Erklärung an, speichert sie und bestätigt den Eingang sofort per E-Mail.
// Die Erklärung gilt auch, wenn die Bestellnummer nicht passt. Ob es die Bestellung gibt, verrät die Antwort nicht.
// Bestellung, Bestand und Zahlung bleiben unverändert, die Rückabwicklung macht der Shop von Hand.
import { lang } from "../_lib/config.js";
import { json, error, clean, isEmail } from "../_lib/http.js";
import { sendWithdrawalReceipt, sendWithdrawalNotification } from "../_lib/mail.js";

// Schutz davor, dass jemand über das Formular fremde Postfächer mit Mails überschüttet
const PER_EMAIL_PER_HOUR = 3;
const TOTAL_PER_HOUR = 40;

const oneLine = (s, max) => clean(s, max * 2).replace(/\s+/g, " ").slice(0, max);

export async function onRequestPost({ request, env, waitUntil }) {
  const body = await request.json().catch(() => ({}));
  const w = {
    name: oneLine(body.name, 100),
    order_ref: oneLine(body.order, 120),
    email: oneLine(body.email, 254).toLowerCase(),
    details: clean(body.details, 1000),
    language: lang(body.lang),
  };
  if (!w.name || !w.order_ref || !isEmail(w.email)) return error("withdraw_fields");

  const recent = await env.DB
    .prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(email = ?1), 0) AS own FROM withdrawals WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 hour')`)
    .bind(w.email)
    .first();
  if (recent.own >= PER_EMAIL_PER_HOUR || recent.total >= TOTAL_PER_HOUR) return error("withdraw_limit", 429);

  const number = w.order_ref.toUpperCase().match(/[A-Z]{2,4}-[A-Z0-9]{6}/)?.[0];
  const order = number ? await env.DB.prepare(`SELECT id, email FROM orders WHERE id = ?1`).bind(number).first() : null;
  w.order_id = order?.id ?? null;

  const saved = await env.DB
    .prepare(`INSERT INTO withdrawals (name, order_ref, order_id, email, details, language) VALUES (?1, ?2, ?3, ?4, ?5, ?6) RETURNING id, created_at`)
    .bind(w.name, w.order_ref, w.order_id, w.email, w.details, w.language)
    .first();
  Object.assign(w, saved);

  // Die Bestätigung muss den Inhalt der Erklärung wiedergeben. Passt die Adresse zu keiner Bestellung,
  // werden Links darin unkenntlich gemacht, damit sich das Formular nicht zum Verschicken von Werbung eignet.
  const ownOrder = Boolean(order && String(order.email || "").toLowerCase() === w.email);
  const noLinks = (s) => s.replace(/\b(?:https?:\/\/|www\.)\S+/gi, "[Link]");
  const sent = await sendWithdrawalReceipt(env, ownOrder ? w : { ...w, name: noLinks(w.name), order_ref: noLinks(w.order_ref), details: noLinks(w.details) });
  const mailSent = sent?.ok === true;
  if (mailSent) await env.DB.prepare(`UPDATE withdrawals SET mail_sent = 1 WHERE id = ?1`).bind(w.id).run();
  waitUntil(sendWithdrawalNotification(env, { ...w, mailSent, ownOrder }));

  return json({ ok: true, receivedAt: w.created_at, mailSent });
}

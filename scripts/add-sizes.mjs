// Hängt die Größe aus der Spalte „Anmerkungen“ der Produktliste an die englische Beschreibung an,
// in cm und Zoll, zum Beispiel: Size: 29.7 × 21 cm (11.7 × 8.3 in)
//
//   npm run sizes                          Probelauf gegen den lokalen Shop: zeigt nur, was passieren würde
//   npm run sizes -- --write               schreibt in den lokalen Shop
//   npm run sizes -- --target online       Probelauf gegen den Shop bei Cloudflare (fragt nach dem Passwort der Verwaltung)
//   npm run sizes -- --target online --write
//
// Bestehende Texte, Preise, Bilder und Bestand bleiben unverändert, es wird nur eine Zeile angehängt.
// Produkte, in deren Beschreibung schon „Size:“ steht, werden übersprungen. Das Skript lässt sich also wiederholen.
// Die Produkte werden über die Spalte „Adresse“ gefunden, ersatzweise über den englischen Namen.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const option = (name) => (argv.includes(`--${name}`) ? argv[argv.indexOf(`--${name}`) + 1] : null);
const KNOWN = ["write", "target", "file"];
const unknown = argv.filter((a) => a.startsWith("--") && !KNOWN.includes(a.slice(2)));
if (unknown.length) { console.error(`Unbekannter Schalter: ${unknown.join(", ")}. Erlaubt sind: ${KNOWN.map((k) => "--" + k).join(", ")}`); process.exit(1); }
if (option("target") && !["local", "online"].includes(option("target"))) { console.error("--target erwartet local oder online."); process.exit(1); }
const WRITE = flag("write");
const TARGET = option("target") === "online" ? "online" : "local";
const FILE = join(ROOT, option("file") || "import/produktliste-06.csv");

function slugify(s) {
  return String(s || "").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " und ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  text = text.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const fmt = (n) => String(Math.round(n * 10) / 10);

// "29,7cm x 21cm" → "Size: 29.7 × 21 cm (11.7 × 8.3 in)", sonst null (zum Beispiel bei „not for sale“)
export function sizeLine(raw) {
  const m = String(raw || "").match(/^\s*(\d+(?:[.,]\d+)?)\s*cm\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*cm\s*$/i);
  if (!m) return null;
  const [a, b] = [m[1], m[2]].map((v) => Number(v.replace(",", ".")));
  return `Size: ${fmt(a)} × ${fmt(b)} cm (${fmt(a / 2.54)} × ${fmt(b / 2.54)} in)`;
}

async function connect() {
  let base, token;
  if (TARGET === "online") {
    base = readFileSync(join(ROOT, "wrangler.toml"), "utf8").match(/PUBLIC_URL\s*=\s*"([^"]+)"/)?.[1];
    token = process.env.ADMIN_TOKEN;
    if (!token) {
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      token = (await rl.question(`Passwort der Verwaltung für ${base}: `)).trim();
      rl.close();
    }
  } else {
    base = "http://localhost:8788";
    const vars = existsSync(join(ROOT, ".dev.vars")) ? readFileSync(join(ROOT, ".dev.vars"), "utf8") : "";
    token = vars.match(/^ADMIN_TOKEN=(.*)$/m)?.[1]?.trim();
    if (!token) throw new Error("In .dev.vars fehlt ADMIN_TOKEN.");
  }
  const api = async (path, opts = {}) => {
    const headers = { authorization: `Bearer ${token}`, ...(opts.headers || {}) };
    if (typeof opts.body === "string") headers["content-type"] = "application/json";
    let res;
    try { res = await fetch(base + path, { ...opts, headers }); }
    catch { throw new Error(TARGET === "local" ? "Der lokale Shop läuft nicht. Bitte in einem zweiten Fenster „npm run dev“ starten." : `${base} ist nicht erreichbar.`); }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) throw new Error("Das Passwort der Verwaltung stimmt nicht.");
    if (!res.ok || data.ok === false) throw new Error(`${opts.method || "GET"} ${path}: ${data.error || res.status}`);
    return data;
  };
  return api;
}

async function main() {
  console.log(`Ziel: ${TARGET === "online" ? "Shop bei Cloudflare" : "lokaler Shop"} · ${WRITE ? "Änderungen werden geschrieben" : "Probelauf, es wird nichts geändert"}\n`);
  const rows = parseCsv(readFileSync(FILE, "utf8"));
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name) => head.indexOf(name);
  const [cNote, cSlug, cName] = [col("anmerkungen"), col("adresse"), col("name (englisch)")];
  if (cNote < 0 || cName < 0) throw new Error("In der Liste fehlt die Spalte „Anmerkungen“ oder „Name (Englisch)“.");

  const api = await connect();
  const products = new Map((await api("/api/admin/products")).products.map((p) => [p.slug, p]));
  let changed = 0, skipped = 0, noSize = 0, missing = 0;
  for (const r of rows.slice(1)) {
    const name = (r[cName] || "").trim();
    if (!name) continue;
    const line = sizeLine(r[cNote]);
    if (!line) { noSize++; continue; }
    const slug = (cSlug >= 0 && r[cSlug]?.trim()) || slugify(name);
    const hit = products.get(slug);
    if (!hit) { missing++; console.log(`nicht im Shop   ${name} (${slug})`); continue; }
    const p = (await api(`/api/admin/products/${hit.id}`)).product;
    const base = p.desc_en || p.desc_de || "";
    if (/\bSize:/i.test(base)) { skipped++; continue; }
    const desc = base ? `${base.trimEnd()}\n\n${line}` : line;
    console.log(`${WRITE ? "ändere  " : "würde ändern"}  ${name}: ${line}`);
    if (WRITE) {
      await api(`/api/admin/products/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({
          slug: p.slug, world: p.world, category: p.category, name_de: p.name_de, name_en: p.name_en,
          desc_de: p.desc_de, desc_en: desc, price_cents: p.price_cents, weight_g: p.weight_g,
          is_unique: p.is_unique, active: p.active, sort: p.sort,
          variants: p.variants.map((v) => ({ id: v.id, label: v.label, sku: v.sku, stock: v.stock })),
        }),
      });
    }
    changed++;
  }
  console.log(`\n${changed} ${WRITE ? "geändert" : "würden geändert"}, ${skipped} hatten schon eine Größe, ${noSize} Zeilen ohne Größenangabe, ${missing} nicht im Shop gefunden.`);
  if (!WRITE) console.log("Das war ein Probelauf. Mit „--write“ werden die Größen eingetragen.");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => { console.error(`\nAbgebrochen: ${err.message}`); process.exit(1); });
}

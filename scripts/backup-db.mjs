// Sichert die Datenbank des Online-Shops (Produkte, Bestellungen, Widerrufe) als SQL-Datei.
//
//   npm run db:backup
//
// Die Datei landet in backups/ (nicht im Repository) und heißt shop-JJJJ-MM-TT-HHMM.sql. Es bleiben die letzten 30 Sicherungen
// liegen, ältere werden gelöscht. Zurückspielen in eine leere Datenbank: wrangler d1 execute judas-jesus-shop --remote --file=backups/DATEI.sql
// Die Bilder und Videos liegen im R2-Speicher und sind in dieser Sicherung nicht enthalten.
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIR = join(ROOT, "backups");
const KEEP = 30;
const DATABASE = "judas-jesus-shop";

mkdirSync(DIR, { recursive: true });
const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const name = `shop-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.sql`;
const file = join(DIR, name);

const res = spawnSync(process.execPath, [join(ROOT, "node_modules/wrangler/bin/wrangler.js"), "d1", "export", DATABASE, "--remote", `--output=${file}`], { stdio: "inherit", cwd: ROOT });
if (res.status !== 0) {
  console.error("\nDie Sicherung ist fehlgeschlagen. Ist wrangler bei Cloudflare angemeldet? (npm run wrangler -- login)");
  process.exit(res.status || 1);
}

const size = statSync(file).size;
if (size < 1000) { console.error(`\nDie Datei ${name} ist nur ${size} Byte groß, das sieht nicht nach einer vollständigen Sicherung aus.`); process.exit(1); }
console.log(`\nGesichert: backups/${name} (${(size / 1024).toFixed(0)} KB)`);

const old = readdirSync(DIR).filter((f) => /^shop-.*\.sql$/.test(f)).sort().reverse().slice(KEEP);
for (const f of old) rmSync(join(DIR, f));
if (old.length) console.log(`${old.length} alte Sicherung(en) gelöscht, es bleiben die letzten ${KEEP}.`);

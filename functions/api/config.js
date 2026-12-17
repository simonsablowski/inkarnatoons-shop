// GET /api/config – öffentliche Einstellungen für die Oberfläche
import { config, COUNTRIES } from "../_lib/config.js";
import { listCategories, listWorlds } from "../_lib/catalog.js";
import { json } from "../_lib/http.js";

// Nur was die Oberfläche braucht: ausgeblendete Fassungen und die Quellen auf dem Rechner bleiben weg
const publicVersions = (list) => (list || []).filter((v) => !v.hidden).map((v) => ({ id: v.id, title_de: v.title_de, title_en: v.title_en || v.title_de, note_de: v.note_de || "", note_en: v.note_en || "", src: v.src, poster: v.poster || "" }));
const otherFilms = Object.fromEntries(Object.entries(config.films || {}).filter(([k]) => !k.startsWith("_")).map(([world, f]) => [world, { aspect: f.aspect || "", versions: publicVersions(f.versions) }]));

export async function onRequestGet({ env }) {
  return json({
    ok: true,
    shopName: config.shopName,
    brand: { name: config.brand.name, suffix: config.brand.suffix, logo: config.brand.logo || "" },
    ageGate: { enabled: config.ageGate?.enabled === true, minAge: config.ageGate?.minAge || 16, rememberDays: config.ageGate?.rememberDays || 30, exitUrl: config.ageGate?.exitUrl || "" },
    film: {
      world: config.film.world, provider: config.film.provider, id: config.film.id,
      versions: publicVersions(config.film.versions),
    },
    films: otherFilms,
    covers: config.covers || {},
    kofi: { name: config.kofi?.name || "", show: config.kofi?.show !== false },
    worlds: await listWorlds(env.DB),
    currency: config.currency,
    shippingNotice: config.shippingNotice && Date.now() < Date.parse(config.shippingNotice.until) ? { de: config.shippingNotice.de, en: config.shippingNotice.en } : null,
    languages: config.languages,
    paymentMethods: config.payments.methods,
    freeShippingFromCents: config.shipping.freeShippingFromCents,
    countries: COUNTRIES,
    packagingWeightG: config.shipping.packagingWeightG || 0,
    zones: config.shipping.zones
      .map((z) => ({ id: z.id, name: z.name, countries: Array.isArray(z.countries) ? z.countries.filter((c) => COUNTRIES.includes(c)) : z.countries, rates: z.rates }))
      .filter((z) => (Array.isArray(z.countries) ? z.countries.length > 0 : !config.shipping.servedCountries?.length)),
    categories: await listCategories(env.DB),
  });
}

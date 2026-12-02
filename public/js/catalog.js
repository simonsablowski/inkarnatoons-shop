// Startseite (alle Produktwelten) und Übersicht einer Produktwelt mit Kategorien, Suche,
// Sortierung und Filtern. Der Zustand steht in der Adresse.
import { start, api, t, loc, lang, config, productCard, worldOf, worldTitle, brandName, esc } from "./shop.js";
import { mountPlayer, mountSupport } from "./film.js";

const form = document.querySelector("#filters");
const grid = document.querySelector("#grid");
const KEYS = ["world", "category", "q", "sort", "max", "instock"];
const state = () => Object.fromEntries(new URLSearchParams(location.search));

function writeState(next) {
  const url = new URL(location.href);
  for (const k of KEYS) {
    if (next[k] && !(k === "sort" && next[k] === "default")) url.searchParams.set(k, next[k]);
    else url.searchParams.delete(k);
  }
  history.replaceState(null, "", url);
}

function readForm() {
  const s = state();
  return { world: s.world || "", category: s.category || "", q: form.q.value.trim(), sort: form.sort.value, max: form.max.value, instock: form.instock.checked ? "1" : "" };
}

function worldTile(w) {
  const pic = w.image ? `<img src="${esc(w.image)}" alt="" loading="lazy">` : `<span class="world-name">${esc(w.name)}</span>`;
  return `<a class="world-tile${w.image ? "" : " no-image"}" href="/?world=${w.slug}">
    <div class="pic">${pic}</div>
    <div class="body">${w.image && !w.title_image ? `<h3 class="sr-only">${esc(w.name)}</h3>` : worldTitle(w, "h3")}<p>${esc(loc(w, "tagline"))}</p>
    <span class="small">${w.product_count ? t(w.product_count === 1 ? "world.itemsOne" : "world.items", { n: w.product_count }) : t("world.soon")}</span></div>
  </a>`;
}

// Vier Posen in den Ecken der Startseite. Die Trefferfläche (links, oben, Breite, Höhe in Prozent)
// liegt nur auf der Figur; darüber erscheint die Fassung mit dem handgeschriebenen Satz.
const POSES = [
  ["ol", [0.6, 0.6, 77.6, 98.9]],
  ["or", [32.2, 0.6, 67.1, 98.7]],
  ["ul", [0.6, 0.6, 55.1, 98.8]],
  ["ur", [0.8, 0.7, 98.4, 98.6]],
];

function poses() {
  return `<div class="poses" aria-hidden="true">${POSES.map(([k, [x, y, w, h]]) => `<div class="pose pose-${k}">
    <img src="/img/posen/mm-${k}-1.webp" alt="">
    <span class="hit" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>
    <img class="say" src="/img/posen/mm-${k}-2.webp" alt="">
  </div>`).join("")}</div>`;
}

// Die oberen Posen beginnen schon neben der Kopfzeile, dafür braucht das Stylesheet ihre Höhe.
new ResizeObserver(([entry]) => document.documentElement.style.setProperty("--header-h", `${entry.target.offsetHeight}px`))
  .observe(document.querySelector("#site-header"));

// Kasten für die freiwillige Unterstützung, steht auf jeder Weltseite unten in der rechten Spalte
const SUPPORT = `<div class="support" id="support"></div>`;

// Rechte Spalte mit Player und Unterstützung
const filmColumn = () => `<div class="hero-film" id="film">
        <h2>${t("film.heading")}</h2>
        <div class="versions" id="versions" role="group" aria-label="${esc(t("film.versions"))}" hidden></div>
        <div class="player" id="player"></div>
        <p class="film-note" id="film-note"></p>
        ${SUPPORT}
      </div>`;

// Übrige Welten: gleiche Aufteilung wie bei Judas & Jesus, links die Kachel, rechts Film oder Cover
const tileHero = (world, right) => `<section class="hero with-film with-tile"><div class="wrap">
      <div class="hero-title">
        <h1 class="sr-only">${esc(world.name)}</h1>
        ${world.title_image || world.image ? `<img src="${esc(world.title_image || world.image)}" alt="">` : `<h2>${esc(world.name)}</h2>`}
        <p>${esc(loc(world, "tagline"))}</p>
      </div>
      ${right}
    </div></section>`;

// Kopfbereich: Startseite zeigt die Themenwelten, eine Welt zeigt ihren eigenen Titel.
// Er wird nur neu aufgebaut, wenn Welt oder Sprache wechseln, damit ein laufender Film
// beim Filtern der Artikel nicht abbricht.
let heroKey = null;
function renderHero(s) {
  const hero = document.querySelector("#hero");
  const world = worldOf(s.world);
  document.title = world ? `${world.name} · ${brandName()}` : brandName();
  const hasFilm = world && world.slug === config().film.world;
  document.querySelector("#list-title").hidden = Boolean(world) && !hasFilm;
  document.querySelector("#list-title").textContent = hasFilm ? t("world.merch") : t("home.all");
  const key = `${world?.slug || ""}|${lang()}`;
  if (key === heroKey) return;
  heroKey = key;
  document.body.dataset.world = world?.slug || "";
  document.body.classList.toggle("home-poses", !world);
  if (world && world.slug === config().film.world) {
    // Judas & Jesus: Titelkarte und daneben der Film zum Ansehen
    hero.innerHTML = `<section class="hero with-film"><div class="wrap">
      <div class="hero-title">
        <h1 class="sr-only">${esc(world.name)}</h1>
        ${world.title_image || world.image ? `<img src="${esc(world.title_image || world.image)}" alt="${esc(world.name)}">` : `<img class="titelkarte" src="/img/titelkarte.jpg" alt="${esc(world.name)}" width="1400" height="1220">`}
        <p>${t("hero.line")}</p>
      </div>
      ${filmColumn()}
    </div></section>`;
    mountPlayer(document.querySelector("#player"), document.querySelector("#film-note"), document.querySelector("#versions"));
  } else if (world && config().films?.[world.slug]?.versions.length) {
    const film = config().films[world.slug];
    hero.innerHTML = tileHero(world, filmColumn());
    const player = document.querySelector("#player");
    if (film.aspect) player.style.aspectRatio = film.aspect;
    mountPlayer(player, document.querySelector("#film-note"), document.querySelector("#versions"), film.versions);
  } else if (world) {
    const cover = config().covers?.[world.slug];
    hero.innerHTML = tileHero(world, `<div class="hero-cover">${cover ? `<img src="${esc(cover)}" alt="${esc(world.name)}">` : ""}${SUPPORT}</div>`);
  } else {
    hero.innerHTML = `<section class="pagehead home"><div class="wrap">
      <h1 class="sr-only">${esc(brandName())}</h1>
      <div class="worlds">${config().worlds.map(worldTile).join("")}</div>
    </div>${poses()}</section>`;
  }
  const support = hero.querySelector("#support");
  if (support) mountSupport(support, Boolean(hero.querySelector("#player")), world?.slug);
}

async function render() {
  const s = state();
  form.q.value = s.q || "";
  form.sort.value = s.sort || "default";
  form.max.value = s.max || "";
  form.instock.checked = s.instock === "1";
  renderHero(s);
  try {
    const p = new URLSearchParams();
    for (const k of KEYS) if (s[k]) p.set(k, s[k]);
    const [{ products }, inWorld] = await Promise.all([
      api(`/api/products?${p}`),
      // Für die Kategorie-Auswahl: welche Kategorien kommen in dieser Welt überhaupt vor?
      api(`/api/products${s.world ? `?world=${encodeURIComponent(s.world)}` : ""}`),
    ]);
    const used = new Set(inWorld.products.map((x) => x.category));
    document.querySelector("#chips").innerHTML =
      `<button type="button" class="chip" data-cat="" aria-pressed="${!s.category}">${t("nav.all")}</button>` +
      config().categories.filter((c) => used.has(c.slug) || c.slug === s.category)
        .map((c) => `<button type="button" class="chip" data-cat="${c.slug}" aria-pressed="${s.category === c.slug}">${esc(loc(c, "name"))}</button>`).join("");
    grid.innerHTML = products.map(productCard).join("");
    document.querySelector("#count").textContent = t(products.length === 1 ? "list.countOne" : "list.count", { n: products.length });
    document.querySelector("#empty").hidden = products.length > 0;
  } catch {
    grid.innerHTML = `<p class="notice error">${t("list.error")}</p>`;
  }
}

let timer;
form.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { writeState(readForm()); render(); }, 250); });
form.addEventListener("submit", (e) => e.preventDefault());
document.querySelector("#chips").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-cat]");
  if (!chip) return;
  writeState({ ...readForm(), category: chip.dataset.cat });
  render();
});
document.querySelector("#reset").addEventListener("click", () => { writeState({ world: state().world }); render(); });

start(render);

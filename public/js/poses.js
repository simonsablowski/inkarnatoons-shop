// Vier Posen in den Ecken des schwarzen Bereichs oben. Die Trefferfläche (links, oben, Breite, Höhe in Prozent)
// liegt nur auf der Figur; darüber erscheint die Fassung mit dem handgeschriebenen Satz.
const POSES = [
  ["ol", [0.8, 0.6, 91, 98.8]],
  ["or", [1.2, 0.6, 98.1, 98.9]],
  ["ul", [0.7, 0.6, 64.9, 98.9]],
  ["ur", [0.8, 0.7, 98.5, 98.6]],
];

const html = () => `<div class="poses" aria-hidden="true">${POSES.map(([k, [x, y, w, h]]) => `<div class="pose pose-${k}">
    <img src="/img/posen/mm-${k}-1.webp" alt="">
    <span class="hit" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>
    <img class="say" src="/img/posen/mm-${k}-2.webp" alt="">
  </div>`).join("")}</div>`;

// Die oberen Posen beginnen schon neben der Kopfzeile, dafür braucht das Stylesheet ihre Höhe.
let watching = false;
function watchHeader() {
  const header = document.querySelector("#site-header");
  if (watching || !header) return;
  watching = true;
  new ResizeObserver(() => document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`)).observe(header);
}

// Setzt die Posen in einen schwarzen Abschnitt. band: niedrige Seiten bekommen dafür ein schwarzes Band.
export function mountPoses(stage, { band = false } = {}) {
  watchHeader();
  document.body.classList.add("has-poses");
  document.body.classList.toggle("poses-band", band);
  stage.classList.add("pose-stage");
  stage.querySelector(":scope > .poses")?.remove();
  stage.insertAdjacentHTML("beforeend", html());
}

// Alle Seiten außer der Übersicht (dort setzt catalog.js die Posen in den Kopfbereich):
// den Titelbalken nutzen oder, wo es keinen gibt, ein leeres Band einfügen.
export function mountPageBand() {
  const main = document.querySelector("main");
  if (!main || document.querySelector("#hero")) return;
  let stage = main.querySelector(":scope > .pagehead");
  if (!stage) {
    stage = document.createElement("section");
    stage.className = "pagehead band-only";
    main.prepend(stage);
  }
  mountPoses(stage, { band: true });
}

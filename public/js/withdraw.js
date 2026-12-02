// Widerrufsfunktion (§ 356a BGB): Angaben machen, „Widerruf bestätigen“, Eingang wird angezeigt und gemailt
import { start, api, t, lang, errorText, esc } from "./shop.js";

const view = document.querySelector("#view");
// Eingaben überstehen den Sprachwechsel und eine Fehlermeldung
const values = { name: "", order: new URLSearchParams(location.search).get("order") || "", email: "", details: "" };
let notice = "";
let result = null;

function render() {
  if (result) {
    const time = new Intl.DateTimeFormat(lang() === "de" ? "de-DE" : "en-GB", { dateStyle: "long", timeStyle: "medium", timeZone: "Europe/Berlin" }).format(new Date(result.receivedAt));
    view.innerHTML = `<h2>${t("withdraw.doneTitle")}</h2>
      <p><strong>${t("withdraw.done", { time })}</strong></p>
      <p>${t("withdraw.name")}: ${esc(values.name)}<br>${t("withdraw.order")}: ${esc(values.order)}<br>${esc(values.email)}${values.details ? `<br>${esc(values.details)}` : ""}</p>
      <p class="${result.mailSent ? "" : "notice error"}">${result.mailSent ? t("withdraw.mailed", { email: esc(values.email) }) : t("withdraw.mailFailed")}</p>
      <p><button type="button" class="btn secondary" id="save">${t("withdraw.save")}</button></p>`;
    return;
  }
  const field = (name, label, attrs, hint) => `<label><span>${label}</span><input ${attrs} name="${name}" value="${esc(values[name])}" required>${hint ? `<small class="small">${hint}</small>` : ""}</label>`;
  view.innerHTML = `<p>${t("withdraw.intro")} <a href="/legal.html#widerruf">${t("withdraw.policy")}</a></p>
    ${notice ? `<p class="notice error" role="alert">${esc(notice)}</p>` : ""}
    <form class="withdraw-form" id="form">
      ${field("name", t("withdraw.name"), 'type="text" maxlength="100" autocomplete="name"')}
      ${field("order", t("withdraw.order"), 'type="text" maxlength="120"', t("withdraw.orderHint"))}
      ${field("email", t("withdraw.email"), 'type="text" inputmode="email" maxlength="254" autocomplete="email"')}
      <label><span>${t("withdraw.details")}</span><textarea name="details" rows="4" maxlength="1000">${esc(values.details)}</textarea></label>
      <p class="small">${t("withdraw.statement")}</p>
      <button type="submit" class="btn">${t("withdraw.confirm")}</button>
    </form>`;
}

view.addEventListener("input", (e) => { if (e.target.name in values) values[e.target.name] = e.target.value; });
view.addEventListener("click", (e) => { if (e.target.id === "save") window.print(); });
view.addEventListener("submit", async (e) => {
  e.preventDefault();
  const button = e.target.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    result = await api("/api/withdraw", { method: "POST", body: JSON.stringify({ ...values, lang: lang() }) });
    notice = "";
  } catch (err) {
    notice = errorText(err);
  }
  render();
});

start(render);

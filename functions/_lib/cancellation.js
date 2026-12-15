// Widerrufsbelehrung und Muster-Widerrufsformular für die Bestellbestätigung (Textform).
// Derselbe Text steht in public/legal.html (Abschnitt #widerruf, deutsch und englisch). Alle Stellen zusammen ändern.
import { config } from "./config.js";
import { escapeHtml as e } from "./http.js";

const s = config.seller;
const SELLER_LINE = `${s.name}, ${s.street}, ${s.zip} ${s.city}, E-Mail: ${s.email}`;

const SECTIONS = [
  {
    h: "Widerrufsrecht",
    blocks: [
      { p: "Verbraucher haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen." },
      { p: "Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag," },
      {
        ul: [
          "an dem Sie oder ein von Ihnen benannter Dritter, der nicht Beförderer ist, die Waren in Besitz genommen haben beziehungsweise hat;",
          "bei mehreren Waren, die Sie im Rahmen einer einheitlichen Bestellung bestellt haben und die getrennt geliefert werden, an dem Sie oder ein von Ihnen benannter Dritter die letzte Ware in Besitz genommen haben beziehungsweise hat.",
        ],
      },
      { p: `Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${SELLER_LINE}) mittels einer eindeutigen Erklärung (zum Beispiel per Brief oder E-Mail) über Ihren Entschluss informieren, diesen Vertrag zu widerrufen. Sie können dafür das untenstehende Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.` },
      { p: "Sie können Ihr Widerrufsrecht auch online unter https://shop.inkarnatoons.com/widerruf ausüben. Wenn Sie diese Online-Funktion nutzen, übermitteln wir Ihnen unverzüglich auf einem dauerhaften Datenträger (zum Beispiel per E-Mail) eine Eingangsbestätigung mit dem Inhalt Ihrer Widerrufserklärung sowie Datum und Uhrzeit ihres Eingangs." },
      { p: "Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden." },
    ],
  },
  {
    h: "Folgen des Widerrufs",
    blocks: [
      { p: "Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme zusätzlicher Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist." },
      { p: "Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart. In keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet." },
      { p: "Wir können die Rückzahlung verweigern, bis wir die Waren wieder zurückerhalten haben oder bis Sie den Nachweis erbracht haben, dass Sie die Waren zurückgesandt haben, je nachdem, welches der frühere Zeitpunkt ist." },
      { p: "Sie haben die Waren unverzüglich und in jedem Fall spätestens binnen vierzehn Tagen ab dem Tag, an dem Sie uns über den Widerruf dieses Vertrags unterrichten, an uns zurückzusenden oder zu übergeben. Die Frist ist gewahrt, wenn Sie die Waren vor Ablauf der Frist von vierzehn Tagen absenden." },
      { p: "Sie tragen die unmittelbaren Kosten der Rücksendung der Waren." },
      { p: "Sie müssen für einen etwaigen Wertverlust der Waren nur aufkommen, wenn dieser Wertverlust auf einen zur Prüfung der Beschaffenheit, Eigenschaften und Funktionsweise der Waren nicht notwendigen Umgang mit ihnen zurückzuführen ist." },
    ],
  },
  {
    h: "Ausschluss des Widerrufsrechts",
    blocks: [
      { p: "Das Widerrufsrecht besteht nicht bei Waren, die nicht vorgefertigt sind und für deren Herstellung eine individuelle Auswahl oder Bestimmung durch den Verbraucher maßgeblich ist oder die eindeutig auf die persönlichen Bedürfnisse des Verbrauchers zugeschnitten sind." },
      { p: "Das Widerrufsrecht besteht ferner nicht bei der Lieferung von Ton- oder Videoaufnahmen (zum Beispiel einer DVD) in einer versiegelten Packung, wenn die Versiegelung nach der Lieferung entfernt wurde." },
    ],
  },
  {
    h: "Muster-Widerrufsformular",
    blocks: [
      { p: "(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)" },
      { p: `An ${SELLER_LINE}:` },
      { p: "Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*):" },
      { p: "Bestellt am (*) / erhalten am (*):" },
      { p: "Name des/der Verbraucher(s):" },
      { p: "Anschrift des/der Verbraucher(s):" },
      { p: "Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier):" },
      { p: "Datum:" },
      { p: "(*) Unzutreffendes streichen." },
    ],
  },
];

const SELLER_LINE_EN = `${s.name}, ${s.street}, ${s.zip} ${s.city}, Germany, email: ${s.email}`;

const SECTIONS_EN = [
  {
    h: "Right of withdrawal",
    blocks: [
      { p: "Consumers have the right to withdraw from this contract within fourteen days without giving any reason." },
      { p: "The withdrawal period is fourteen days from the day" },
      {
        ul: [
          "on which you or a third party named by you, who is not the carrier, took possession of the goods;",
          "in the case of several goods that you ordered in one order and that are delivered separately, on which you or a third party named by you took possession of the last of the goods.",
        ],
      },
      { p: `To exercise your right of withdrawal, you must inform us (${SELLER_LINE_EN}) of your decision to withdraw from this contract by means of a clear statement (for example by letter or email). You may use the model withdrawal form below, but it is not mandatory.` },
      { p: "You can also exercise your right of withdrawal online at https://shop.inkarnatoons.com/widerruf. If you use this online function, we will send you without delay, on a durable medium (for example by email), a confirmation of receipt with the content of your withdrawal statement and the date and time it was received." },
      { p: "To meet the withdrawal period, it is sufficient that you send the notice of exercising the right of withdrawal before the withdrawal period has expired." },
    ],
  },
  {
    h: "Consequences of withdrawal",
    blocks: [
      { p: "If you withdraw from this contract, we must refund to you all payments we have received from you, including delivery costs (with the exception of additional costs resulting from your choice of a type of delivery other than the least expensive standard delivery we offer), without undue delay and at the latest within fourteen days from the day on which we received the notice of your withdrawal from this contract." },
      { p: "For this refund we use the same means of payment that you used for the original transaction, unless expressly agreed otherwise with you. In no case will you be charged fees because of this refund." },
      { p: "We may refuse the refund until we have received the goods back or until you have provided evidence that you have sent the goods back, whichever is earlier." },
      { p: "You must send the goods back to us or hand them over without undue delay and in any case no later than fourteen days from the day on which you inform us of the withdrawal from this contract. The deadline is met if you send the goods before the period of fourteen days has expired." },
      { p: "You bear the direct costs of returning the goods." },
      { p: "You are only liable for any loss in value of the goods if this loss in value is due to handling that was not necessary to check the condition, properties and functioning of the goods." },
    ],
  },
  {
    h: "Exclusion of the right of withdrawal",
    blocks: [
      { p: "There is no right of withdrawal for goods that are not prefabricated and for whose production an individual selection or decision by the consumer is decisive, or that are clearly tailored to the personal needs of the consumer." },
      { p: "There is also no right of withdrawal for the supply of audio or video recordings (for example a DVD) in a sealed package if the seal was removed after delivery." },
    ],
  },
  {
    h: "Model withdrawal form",
    blocks: [
      { p: "(If you want to withdraw from the contract, please fill in this form and send it back.)" },
      { p: `To ${SELLER_LINE_EN}:` },
      { p: "I/We (*) hereby withdraw from the contract concluded by me/us (*) for the purchase of the following goods (*):" },
      { p: "Ordered on (*) / received on (*):" },
      { p: "Name of the consumer(s):" },
      { p: "Address of the consumer(s):" },
      { p: "Signature of the consumer(s) (only for notification on paper):" },
      { p: "Date:" },
      { p: "(*) Delete as appropriate." },
    ],
  },
];

const NOTE_EN = "This is a translation for your convenience. If in doubt, the German version applies.";

// HTML-Block für die Bestätigungsmail, am Ende unter einer Linie
export function cancellationHtml(l) {
  const body = (l === "de" ? SECTIONS : SECTIONS_EN).map((sec) =>
    `<p style="margin:16px 0 4px;font-weight:bold">${e(sec.h)}</p>` +
    sec.blocks.map((b) => (b.ul
      ? `<ul style="margin:4px 0;padding-left:20px">${b.ul.map((i) => `<li style="margin:2px 0">${e(i)}</li>`).join("")}</ul>`
      : `<p style="margin:4px 0">${e(b.p)}</p>`)).join("")).join("");
  return `<div style="margin-top:28px;border-top:2px solid #000000;padding-top:16px;font-size:13px;line-height:1.45">
    <p style="margin:0 0 4px;font-size:16px;font-weight:bold">${l === "de" ? "Widerrufsbelehrung" : "Cancellation policy"}</p>
    ${l === "de" ? "" : `<p style="margin:4px 0">${NOTE_EN}</p>`}${body}</div>`;
}

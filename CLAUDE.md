# Hinweise für Claude

Diese Datei fasst zusammen, was beim Arbeiten an diesem Projekt wichtig ist und nicht schon aus Code und README hervorgeht. Technische Details stehen in der README.

## Projekt und Beteiligte

- Online-Shop „Inkarnatoons Shop“ für die Filmemacher Olaf Encke und Claudia Romero (Inkarnatoons). Mehrere Themenwelten: Judas & Jesus (Merch und der Film zum kostenlosen Ansehen), Wild Wolf, King of Fools, Kartenspiel Schwarzer Peter.
- Simon Sablowski baut den Shop für die beiden. Er hat am Film mitgearbeitet. Wünsche von Olaf und Claudia kommen meist über Simon, oft als weitergeleitete Chatnachrichten.
- Live unter https://shop.inkarnatoons.com (CNAME bei STRATO auf judas-jesus-shop.pages.dev).

## Zusammenarbeit mit Simon

- Mit Simon auf Deutsch sprechen, immer „du“. Fließende, ganze Sätze, keine Gedankenstriche, keine Stichwort-Stakkatos.
- Git: Commit-Nachrichten immer auf Englisch, kurz, im Imperativ. Claude committet und pusht direkt auf `main`. Autor: Simon Sablowski <simonsablowski@users.noreply.github.com>.
- Simon arbeitet unter Windows im Ordner `D:\Development\inkarnatoons-shop`. Nach einem Push sagt Claude ihm, was er ausführen muss, in der Regel:
  ```
  git pull
  npm run db:remote   (nur wenn es eine neue Datei in migrations/ gibt)
  npm run deploy
  ```
- Claude deployt nicht selbst und hat keinen Zugang zu Cloudflare. Den Online-Shop kann Claude aus seiner Umgebung meist nicht abrufen, Simon prüft das Ergebnis im Browser.
- Große Dateien (Videos, Olafs Rohdateien) sind nicht im Repository, sondern nur in Simons Ordner unter `import/` (siehe `.gitignore`). Wenn die Sitzung mit Simons Rechner verbunden ist, lassen sie sich dort lesen und schreiben. Dateien über 400 MB lassen sich nicht direkt holen, dafür gibt es `npm run split` (zerlegt) und `npm run film:join` (setzt zusammen).
- Vor größeren Änderungen am Aussehen lokal testen (`npm run dev`, siehe README) und Bildschirmfotos ansehen. Die Altersabfrage erscheint zuerst, im Test auf `#age-yes` klicken. Das Chromium in der Testumgebung spielt kein H.264 ab, Videos lassen sich dort also nicht abspielen.

## Feste Regeln

- **Cloudflare-Namen nicht ändern:** Pages-Projekt `judas-jesus-shop`, D1-Datenbank `judas-jesus-shop`, R2-Speicher `judas-jesus-shop-media`. Sie lassen sich bei Cloudflare nicht umbenennen und stehen in `wrangler.toml`, `package.json` und `scripts/setup-cloudflare.mjs`. `database_id` und `PUBLIC_URL` in `wrangler.toml` sind die echten Werte.
- **Gestaltung nach Olafs Vorgaben:** sachlich, flächig, comicartig 2D. Nur Schwarz, Weiß und ein Rot (`--red: #e2001a`, gemessen aus Olafs Zeichnungen). Eine Schrift (Figtree) für alles, auch Preise und Überschriften. Gezeichnet sind nur der Schriftzug des Shops (`public/img/marke/logo.png`) und die Titel in den Kacheln der Themenwelten. Keine runden Ecken, keine Schatten. Oben schwarz, unten weiß. Andere Farbvarianten für den unteren Bereich wurden ausprobiert und verworfen.
- **Altersabfrage ab 18** vor allen Seiten außer der Rechtsseite. Der Film enthält Nacktheit und erotische Inhalte, das Publikum sind vor allem Erwachsene.
- **Zwei Originalzeichnungen werden nicht in den Shop aufgenommen:** „Secret Snapshot Toilet“ und „Mary M. Wanna Be Cool“ zeigen die Figur als Jugendliche. Claude hilft nicht dabei, diese Motive zu veröffentlichen oder zu verkaufen, auch nicht in abgewandelter Form. Die übrigen Zeichnungen zeigen die erwachsene Figur und sind in Ordnung. Ebenfalls draußen bleibt der Hintergrund `JJ_BG_10` (Judas' Zimmer), weil an der Wand Schnappschüsse der Figur hängen. `scripts/import-produkte.mjs` überspringt alle drei Motive.
- **Ebenfalls nicht im Shop (seit IKS-036):** `JJ_Design_11` (Kinder-Aufstellung), `JJ_Design_18` (frühe Skizze von Jesus als Kind), `JJ_Design_19` (Turnaround „Jesus Teenager“) und `JJ_Gag_12` („sheepriding“ aus Magdalenas frühen Tagen) zeigen Figuren als Kinder oder Jugendliche nackt oder in zweideutigem Zusammenhang. `JJ_Gag_03` (Postkarte mit nackten Eltern und Neugeborenem) bleibt vorsorglich auch draußen. Das Importskript sperrt sie, die Dateien kommen nicht nach `import/bilder`.
- **Produkttexte nur auf Englisch:** Name und Beschreibung der Produkte pflegen Olaf und Claudia auf Englisch. Die Oberfläche des Shops ist zweisprachig (Deutsch und Englisch). Seit IKS-045 fragt die Verwaltung nur noch den englischen Namen und die englische Beschreibung ab, der Shop zeigt sie in beiden Sprachen (alte deutsche Texte bleiben unverändert in der Datenbank). Größen stehen als „Size: 29.7 × 21 cm (11.7 × 8.3 in)“ am Ende der Beschreibung, eingetragen mit `npm run sizes` (IKS-046, hängt nur an, ist wiederholbar).
- **Keine fremde Musik:** Keine Musik ohne Rechte veröffentlichen, auch nicht verfremdet oder „per KI bearbeitet“.

## Inhalte und Stand

- **Produkte:** Seit Dezember 2026 ist die Verwaltung (`/admin.html`) die Quelle der Wahrheit. Olaf und Claudia ändern dort Preise, Beschreibungen, Sichtbarkeit und Bilder, Claudia ersetzt Bilder mit sexuellen oder erotischen Inhalten durch zensierte Fassungen. Das Google Sheet und `import/produktliste-06.csv` sind veraltet. `npm run import … --target online --write` bricht deshalb ab (`import.sourceOfTruth` in `shop.config.json`), nur `--force` überschreibt trotzdem. Ein Import würde geänderte Preise, Texte und zensierte Bilder zurücksetzen. Die Verwaltung ist auch die einzige Kopie der Produktdaten, die Datenbank sollte regelmäßig mit `npm run db:backup` gesichert werden (Dateien in `backups/`, nicht im Repository).
- **Themenwelten:** Kachel und Schriftzug werden in der Verwaltung (`/admin.html`) hochgeladen und liegen in R2. Olafs Kacheln für alle vier Welten (seit IKS-026, auch King of Fools) liegen im Repository unter `public/img/kacheln/` und sind über `migrations/0007_neue_kacheln.sql` eingetragen; ein Upload in der Verwaltung ersetzt sie. Die frühere einzelne Figur neben der Judas & Jesus Kachel ist seit IKS-025 entfernt (die Spalte `figure_image` bleibt ungenutzt in der Datenbank). Die Kacheln enthalten den gezeichneten Titel schon selbst.
- **Film:** Vier Fassungen in `shop.config.json` unter `film.versions` (Reihenfolge: Film, Rough Animation, Layout-Animatic, Thumbnail-Animatic). Die Videos liegen in R2 unter `film/…`, Upload mit `npm run film:upload -- --target online`. Der Hauptfilm ist die Originaldatei (H.264, Stereo als erste und 5.1 als zweite Tonspur, Browser spielen Stereo).
- **Musikrechte:** Thumbnail- und Layout-Animatic gibt es seit dem 11. Oktober 2026 in neuen Fassungen mit Musik ohne Rechteprobleme (`import/10-11/…_musikRECHTE.mp4`). Sie werden im Original hochgeladen (745 und 858 MB), weil sie sich über die Verbindung zu Simons Rechner nicht schnell genug holen ließen. Eine kleinere Web-Fassung (etwa 60 bis 80 MB) wäre für die Besucher besser, wenn es die Verbindung erlaubt. Die frühere Thumbnail-Fassung mit dem Ton des Layout-Animatics und die stumme Fassung sind überholt.
- **Fassungen ausblenden:** Eine Fassung mit `"hidden": true` in `film.versions` erscheint nicht im Shop, etwa solange ein Upload noch läuft. Beide neuen Animatics sind seit dem 12. Oktober 2026 oben und sichtbar. Das Upload-Skript setzt abgebrochene Übertragungen fort (`import/.upload-stand.json`).
- **Unverkäufliche Stücke:** Produkte mit Preis 0 zeigen „Not for sale“ statt Preis und lassen sich nicht in den Warenkorb legen. Gedacht für Olafs Katzen-Gag (Bild `RL_01`) in den Originalzeichnungen von Judas & Jesus.
- **Kommt noch von Olaf und Claudia (per WeTransfer):** Fotos der King-of-Fools-Originale dauern noch.
- **Cover auf den Weltseiten:** Wild Wolf und Schwarzer Peter zeigen seit IKS-028 links die Kachel und rechts ein Cover (`covers` in `shop.config.json`, Bilder in `public/img/cover/`).
- **Film King of Fools:** seit IKS-030 rechts neben der Kachel (`films` in `shop.config.json`), Quelle `import/film/king-of-fools.mp4` (H.264, 636 × 480, 8:52, 57 MB), Upload mit `npm run film:upload -- --target online --only king-of-fools`.
- **Fursona:** Seit IKS-031 gibt es im Warenkorb das freiwillige Feld „Dein Fursona (optional)“ für einen persönlichen Gruß. Es steht in den Bestellmails, in der Verwaltung und auf dem Packzettel, nie auf Adressaufkleber oder Rechnung.
- **Widerrufsfunktion:** Seit IKS-018 steht in jeder Fußzeile „Vertrag widerrufen“ (`/widerruf.html`, ohne Altersabfrage). Erklärungen landen in der Tabelle `withdrawals`, in der Verwaltung und per Mail bei Käufer und `SHOP_EMAIL`. Bestellung, Bestand und Erstattung bleiben Handarbeit.
- **Posen:** Vier Posen von Maria Magdalena (überarbeitet von Claudia, IKS-034) rahmen den schwarzen Bereich oben auf jeder Shopseite ein (`public/js/poses.js`, Bilder in `public/img/posen/`, zugeschnitten aus quadratischen JPGs). Niedrige Seiten bekommen dafür ein Band von rund 350 px. Auf der Rechtsseite erscheinen sie nur nach bestätigter Altersabfrage, unter 1200 px Fensterbreite gar nicht.
- **Ko-fi:** Seit IKS-032 führt der Button zu https://ko-fi.com/inkarnatoons (`kofi.name`) und steht auf allen Seiten der Themenwelten unter Film oder Cover.

- **Produktliste seit IKS-036:** Olafs Excel-Stand mit korrigierten Texten liegt als `import/produktliste-06.csv` im Repository, die neu zugeschnittenen Fotos in `import/bilder` (die alten in `import/bilder/vor-neuzuschnitt`). Die Spalte „Adresse“ hält die Adresse eines Produkts fest. Zeilen ohne Bilddatei behalten ihre Bilder im Shop. `JJ_Gag_03`-Sperre siehe oben, `KoF_Gag_03` (explizit) ist als Entwurf angelegt, bis Olaf und Claudia die Rechtslage geklärt haben. Das Google Sheet ist älter als diese Liste, ein `npm run import` ohne `--file` würde alte Preise zurückbringen.

## Noch nicht erledigt

- Resend (E-Mail) ist eingerichtet, `shop@inkarnatoons.com` wird an Olaf und Claudia weitergeleitet (bei Olaf unbestätigt). Stripe läuft im Testmodus mit erfolgreichen Testbestellungen. Offen: Live-Modus aktivieren, eine echte Bestellung testen und in Stripe erstatten.
- Firmendaten (`seller`) und Rechtstexte sind seit dem 10. November 2026 eingepflegt (IKS-017). Die Umsatzsteuer-ID DE308384712 ist bestätigt (Olaf nannte zuerst auch DE308082487, die gilt nicht). Offen: die Steuernummer fehlt, Verpackungsregister und Jugendschutz beim Versand der FSK-16-DVD müssen Olaf und Claudia klären. Die elektronische Widerrufsfunktion (IKS-018) und die Beschriftung des Bestellbuttons (IKS-019) sind eingebaut. Die Registrierung bei LUCID gehen Olaf, Claudia und Simon an.
- Ob Stripe, PayPal und Ko-fi erotische Inhalte erlauben, ist ungeklärt.
- Versand: Zum Start wird nur nach Deutschland und in die USA geliefert (`shipping.servedCountries`, IKS-037). Andere EU-Länder bräuchten je Land eine Registrierung im Verpackungsregister und einen Bevollmächtigten. Eine günstigere Stufe für kleine Sendungen fehlt, die Tarife basieren auf DHL Paket für Privatkunden und sind für die USA nachzurechnen. Zoll und Einfuhrabgaben trägt die Kundschaft, bei Ausfuhr in die USA ist die Umsatzsteuer mit der Steuerberatung zu klären, und die Rechtstexte gibt es seit IKS-021 auch auf Englisch (Übersetzung, maßgeblich bleibt Deutsch).
- Formate der Zeichnungen stehen bisher nur im Sheet unter „Anmerkungen“ und werden im Shop nicht angezeigt (eine Spalte „Format“ wurde angeboten).
- Die Domain inkarnatoons.com (Registrar Cronon/STRATO) verlängert sich laut Simon jedes Jahr automatisch.

-- Widerrufserklärungen aus der Widerrufsfunktion (§ 356a BGB)
CREATE TABLE withdrawals (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  name        TEXT NOT NULL,
  order_ref   TEXT NOT NULL,              -- Angabe zum Vertrag, wie eingegeben
  order_id    TEXT,                       -- passende Bestellung, falls die Nummer erkannt wurde
  email       TEXT NOT NULL,              -- dorthin geht die Eingangsbestätigung
  details     TEXT NOT NULL DEFAULT '',   -- optional: welcher Teil des Vertrags
  language    TEXT NOT NULL DEFAULT 'de',
  mail_sent   INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_withdrawals_email ON withdrawals(email, created_at);

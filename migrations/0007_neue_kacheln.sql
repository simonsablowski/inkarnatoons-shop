-- Olafs neue Kacheln (liegen im Repository unter public/img/kacheln) und King of Fools als vierte Welt.
-- Namen, Kurztexte und Reihenfolge vorhandener Welten bleiben, wie sie in der Verwaltung stehen.

UPDATE worlds SET image = '/img/kacheln/judas-jesus.webp' WHERE slug = 'judas-jesus';
UPDATE worlds SET image = '/img/kacheln/wild-wolf.webp' WHERE slug = 'wild-wolf';
UPDATE worlds SET image = '/img/kacheln/schwarzer-peter.webp' WHERE slug = 'schwarzer-peter';

INSERT INTO worlds (slug, name, tagline_de, tagline_en, image, sort)
VALUES ('king-of-fools', 'King of Fools', 'Demnächst erhältlich', 'Coming soon', '/img/kacheln/king-of-fools.webp',
        (SELECT COALESCE(MAX(sort), 0) + 10 FROM worlds))
ON CONFLICT (slug) DO UPDATE SET
  image = excluded.image,
  tagline_de = CASE WHEN worlds.tagline_de LIKE 'Platzhalter%' THEN excluded.tagline_de ELSE worlds.tagline_de END,
  tagline_en = CASE WHEN worlds.tagline_en LIKE 'Placeholder%' THEN excluded.tagline_en ELSE worlds.tagline_en END;

-- Der Film zu King of Fools ist online, der Kurztext "Demnächst" passt nicht mehr.
-- Eigene Texte aus der Verwaltung bleiben stehen.
UPDATE worlds SET tagline_de = 'Der Kurzfilm zum Ansehen', tagline_en = 'The short film to watch'
WHERE slug = 'king-of-fools' AND tagline_en = 'Coming soon';

-- Positano.app v0.8: post pubblici del Comune su Instagram, letti con l'API ufficiale di Meta, per la redazione.
-- Solo testo, link, data, indirizzi temporanei delle foto e trascrizione del testo nelle immagini. Si tengono 120 giorni.
CREATE TABLE IF NOT EXISTS social (id TEXT PRIMARY KEY, account TEXT NOT NULL, quando TEXT NOT NULL, testo TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL, foto TEXT NOT NULL DEFAULT '[]', trascritto TEXT, visto TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS social_quando ON social (quando);

-- Positano.app v0.6 «inattaccabile»: l'app segnala gli atti dell'Albo e rimanda al sito del Comune.
-- Via le spiegazioni automatiche degli atti e l'archivio oltre la pubblicazione (fa fede solo l'Albo ufficiale).
DROP TABLE IF EXISTS albo_breve;
DELETE FROM albo WHERE pub_a IS NOT NULL AND pub_a < date('now');
-- Periodo elettorale (L. 28/2000, art. 9): date impostate dal pannello; vuoto = nessun periodo in corso.
INSERT OR IGNORE INTO config (chiave, valore) VALUES ('periodo_elettorale', 'null');

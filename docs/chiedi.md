# «Chiedi all'app» (prototipo)

Ricerca per significato che **sceglie schede esistenti e non scrive risposte**. È spenta di default: si prova aggiungendo `?chiedi=1` all'indirizzo (e `?chiedi=0` per toglierla). Per tutti si accende con `"chiedi": true` in `public/data/meta.json`, solo dopo il sì del curatore.

## Come funziona
1. **Regola fissa per le emergenze** (`public/js/emergenza.js`, nessun modello): parole come ambulanza, incidente, unconscious, Notfall, urgence, herido mettono in cima la scheda del 112. Funziona anche offline.
2. **Ricerca per parole** di sempre, in locale.
3. **Significato**: il Worker confronta la domanda con le ~170 schede usando gli embedding multilingue `@cf/baai/bge-m3` di Workers AI e restituisce al massimo 3 **chiavi** di schede (soglia 0,45). Il telefono le disegna dai propri dati verificati.
4. Un modello generativo che sceglie da un elenco chiuso **non c'è**: le prove dicono che non serve.

Le domande non si salvano. La riga «Ricerca assistita da intelligenza artificiale: sceglie solo schede verificate, non scrive risposte» e la spiegazione aperta coprono l'art. 50 dell'AI Act. Il 112 e i numeri utili restano a un tocco dalla home, fuori da questo percorso.

## Misura (8/12/2026, anteprima del ramo)
`node scripts/valuta-chiedi.mjs https://<indirizzo>` su 125 domande in 5 lingue (`tests/chiedi/domande.json`). Una risposta è giusta se una scheda attesa è fra le prime 3.

| | Giuste fra le prime 3 | 112 sulle 20 emergenze | it | en | de | fr | es |
|---|---|---|---|---|---|---|---|
| Regola + ricerca per parole (oggi) | 50/125 (40%) | 20/20 | 18/48 | 25/41 | 2/12 | 2/12 | 3/12 |
| Regola + significato (bge-m3) | **121/125 (97%)** | **20/20** | 47/48 | 40/41 | 11/12 | 12/12 | 11/12 |

Soglie per accendere: almeno 95% e 112 sempre. **Superate.** Sbagliate: «pile scariche», «Apotheke», «dónde tiro el vidrio» (nessuna scheda sopra soglia: compare la ricerca normale), «quiet beach» (regole della spiaggia invece delle spiagge).

Limiti onesti: le domande le ho scritte io insieme alle schede, quindi il 97% è un tetto; prima di accendere conviene aggiungere 30-50 domande vere di residenti e visitatori. Prima risposta dopo un riavvio del Worker 5-9 secondi (calcolo dell'indice), poi circa 0,7 secondi; se serve, l'indice si salva in D1.

## Accessibilità
axe (WCAG 2.1 AA) sul foglio di ricerca con le schede suggerite, a 390 px: 0 violazioni. I risultati sono nella regione `aria-live` già esistente.

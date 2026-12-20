# Changelog

Tutte le modifiche rilevanti a questo progetto sono documentate qui.
Formato ispirato a [Keep a Changelog](https://keepachangelog.com/it/); versioning [SemVer](https://semver.org/lang/it/).

## [0.9.3] · 2026-12-20

- Eventi: due post che annunciano lo stesso appuntamento (stesso giorno, ora e luogo) danno una riga sola; vince la scheda scritta a mano.
- Post del Comune: un programma ancora in corso resta nell'app anche quando arrivano molti post nuovi.
- Schede automatiche: più spazio per i programmi lunghi.

## [0.9.2] · 2026-12-19

- Schede dei post: i racconti di cose già avvenute sono notizie, non avvisi; un post senza testo aspetta la lettura delle immagini; gli avvisi presi dai post, una volta scaduti, non compaiono fra i «conclusi».

## [0.9.1] · 2026-12-19

- Eventi: solo quelli del prossimo mese con data certa, raggruppati per giorno. Via l'elenco «Ogni anno · di solito il…».
- Un post del Comune con più appuntamenti (il programma di Natale della settimana) diventa un evento per ogni appuntamento.
- Schede dei post: istruzioni più precise all'AI (avviso, evento, notizia), e la scheda si rifà quando arriva il testo letto nelle immagini. Il giro automatico legge 50 post.
- Fonti senza «consultata il …».

## [0.9.0] · 2026-12-19

- I post del Comune su Instagram diventano informazioni dell'app: l'AI li legge (didascalia e testo nelle immagini) e ne fa un avviso, un evento o una notizia, con sintesi automatica dichiarata e link al post. Avvisi ed eventi compaiono nelle loro pagine e in home; le notizie dei giorni scorsi nel blocco «Dal Comune».
- Nuova pagina «Post del Comune» con tutti i post recenti, la sintesi e il testo originale.
- Redazione: in Proposte si vede come ogni post compare in app; «Nascondi dall'app» lo toglie.
- Titolo dell'app: «Positano», senza sottotitolo.
- Home più asciutta: via il saluto, la riga «Home: …», i pannelli vuoti (rifiuti senza raccolta, aperture senza calendario), le ripetizioni nell'allerta, le descrizioni delle tessere; gli eventi in home sono in forma breve.
- Migrazione D1: `0006_social_schede.sql`.

## [0.8.1] · 2026-12-19

### Aggiornato
- **Home: «Prossimi appuntamenti» solo se c'è qualcosa nelle prossime 3 settimane.** Prima mostrava anche una festa di giugno.
- **Nuovo sottotitolo**: «Tutto quello che serve a Positano» (al posto di «La guida civica di Positano»).
- **Contenuti dell'Infopoint del Comune** (il PDF dell'Ufficio del Turismo), così l'app lo sostituisce: Sagra della Zeppola (28-29 dicembre), Positano Mare, Sole e Cultura, Positano in Mostra; Soccorso Alpino (331 4597777); Grassi Junior e NLG Sorrento tra i traghetti; infoline del MAR (331 2085821). Orari di traghetti e bus, numeri utili, Sentiero degli Dei e altre feste c'erano già, e più aggiornati del PDF (che riporta gli orari estivi 2026).

## [0.8.0] · 2026-12-08

### Aggiunto
- **Instagram del Comune in redazione** (in prova): ogni 2 ore il Worker legge i post pubblici di `@comunepositanoofficial` con l'API ufficiale di Meta, e Workers AI (Llama 4 Scout) trascrive il testo nelle slide. In `/admin › Proposte` ogni post può diventare un avviso o, per i calendari dei locali, l'elenco di «Aperti d'inverno»: le righe sono preparate in automatico e la redazione le controlla prima di importarle. Lettore di prova: account business di CREO, da sostituire prima della pubblicazione (`docs/legale.md` § 13).
- **Importa un elenco** può sostituire l'elenco attuale in un solo passaggio: se una riga non va, non cambia nulla, e i locali tolti restano nel registro.

## [0.7.3] · 2026-12-08

### Aggiornato
- **Dominio positanoapp.cre.cy**: dichiarato nel `wrangler.jsonc`; positano.cre.cy e positano-app.crescy.workers.dev rimandano lì (301 per GET/HEAD, 308 per il resto, percorso e query conservati). Le anteprime dei rami restano sui loro indirizzi.
- **Riga del 112 più sobria**: non più il riquadro rosso in cima alla home ma una riga chiara («Emergenze: 112»), verso il fondo. Torna rossa e in alto solo nella modalità Allerta (allerta meteo arancione o rossa). La sezione Emergenze resta com'è.

## [0.7.2] · 2026-12-08

### Aggiornato
- **Travelmar, orario annuale dal 16 novembre 2026** (PDF ufficiale): da Positano 12:10, 13:30, 15:30 via Amalfi, Maiori e Cetara fino a Salerno; arrivi 11:10, 12:30, 15:25. Prima l'app mostrava ancora l'orario del 1° ottobre.
- **Farmacia Rizzo, orari fino a settembre 2027 e turno di notte** (Farmacia Irace di Praiano dal 1° al 15, Rizzo dal 16 a fine mese), dal post del Comune del 29/11.
- **SITA, chiusura della SS163 a Tordigliano con allerta meteo** (ordinanza Anas n. 984 del 19/11/2026, avviso SITA): niente bus Positano-Sorrento in quei giorni, e corse feriali Positano (Chiesa Nuova)-Amalfi.

### Corretto
- «Chiedi all'app»: tolto lo spazio vuoto sotto l'elenco delle schede.

## [0.7.1] · 2026-12-08

### Corretto
- **Regola del 112 più completa**: ora scatta anche per respiro, soffocamento, dolore al petto, ictus, convulsioni, avvelenamento e reazioni allergiche gravi, in 5 lingue. Prima «mio figlio non respira bene» non portava il 112. Aggiunte 8 domande di emergenza al set di prova (ora 133).

## [0.7.0] · 2026-12-08

### Aggiunto
- **«Chiedi all'app»**, acceso: nella ricerca, fino a 3 schede scelte per significato (bge-m3 su Workers AI) e regola fissa che mette in cima il 112. L'AI non scrive testo. Misura su 125 domande in 5 lingue: 97% contro il 40% della ricerca per parole. Dettagli in `docs/chiedi.md`. Si spegne con `"chiedi": false` in `public/data/meta.json`.

## [0.6.0] · 2026-12-08

«Inattaccabile»: l'app indirizza al sito del Comune e non si sovrappone.

### Cambiato
- **Albo pretorio solo come segnalazione**: numero di registro, oggetto originale, date e un bottone «Apri sull'Albo» su ogni atto. Fa fede solo l'Albo ufficiale (art. 32 L. 69/2009).
- **Niente archivio parallelo**: l'osservatore cancella un atto il giorno dopo la fine della pubblicazione. La pagina Consiglio mostra la prossima seduta e le convocazioni in pubblicazione; per delibere e verbali rimanda al Comune.
- **Notifiche solo di servizio**: si sceglie il tipo (allerta, emergenza, acqua/luce/gas, strade e trasporti, rifiuti, chiusure) e il server rifiuta testi con nomi, ruoli o temi politici.
- **Periodo elettorale** (L. 28/2000, art. 9): date impostate dal pannello. In quei giorni partono solo allerte, emergenze, acqua, luce, gas, strade e trasporti, con conferma «impersonale e indispensabile» di chi invia.
- In fondo a ogni pagina: «Guida non ufficiale. Fanno fede il sito e l'Albo del Comune di Positano».

### Rimosso
- Spiegazioni automatiche (AI) degli atti dell'Albo e la tabella `albo_breve` (migrazione `0004_v06.sql`). L'AI resta solo per le bozze della redazione e la traduzione inglese segnalata.
- Lo storico delle delibere del Consiglio caricato una tantum.

## [0.5.1] · 2026-11-05

### Aggiunto
- **Calendari .ics: eventi ricorrenti** (ogni giorno, settimana, mese o anno, con INTERVAL, COUNT, UNTIL, EXDATE e occorrenze spostate). Le feste patronali, segnate una volta con «ogni anno», ora compaiono tutte.
- Collegato il calendario pubblico «Feste positanesi»: 11 feste nei prossimi 13 mesi.

### Rimosso
- Ultimi file del ponte con Super Agenda rimasti nel repository (`integrazioni/superagenda/`, `public/server/superagenda.js` e il suo test), non più usati dalla v0.5.0.

## [0.5.0] · 2026-11-05

### Cambiato
- **Niente più collegamento con Super Agenda**: l'app usa solo fonti istituzionali o link sostituibili.
- **Osservatore dell'Albo pretorio** dentro l'app: il Worker legge la pagina pubblica del portale del Comune ogni 2 ore e conserva un archivio proprio dei metadati (niente allegati, niente categorie con nomi di privati). Albo e Consiglio vengono da lì.
- **Calendari pubblici** di feste ed eventi collegati con un link .ics inserito e sostituibile dal pannello.
- **Proposte**: dagli avvisi del sito del Comune o da un testo incollato (post, comunicati), con bozza AI da approvare.

## [0.4.0] · 2026-11-05

### Aggiunto
- **Collegamento con Super Agenda** (funzione `export-pubblico`, solo campi pubblici): Albo, Consiglio comunale, feste e post del Comune, copiati ogni 2 ore dal cron del Worker.
- **Albo pretorio**: atti in pubblicazione divisi per tipo, oggetti leggibili e spiegazione breve automatica (segnalata), link all'Albo ufficiale.
- **Consiglio comunale**: prossima seduta (dal pannello o dalla convocazione all'Albo) con ordine del giorno e diretta; decisioni delle ultime sedute; in home nei 14 giorni prima.
- **Proposte dai post del Comune**: nel pannello i post Instagram recenti diventano bozze di avviso con l'AI (Workers AI); la redazione controlla e pubblica.
- **Zone e servizi**: avvisi per frazione e per servizio (acqua, luce, gas, strade); la tua zona sul telefono; blocco «Acqua, luce e strade» in home.
- **Notifiche push** senza account (Web Push standard, cifratura RFC 8291 verificata sul vettore ufficiale, VAPID); invio dal pannello a tutti o per zona.
- **Canale WhatsApp del Comune** in home e nella pagina zona, modificabile dal pannello.
- **Mappa offline** in SVG: punti dai nostri dati e, con il workflow settimanale, costa, strade, fermate, defibrillatori e farmacie da OpenStreetMap.
- **Inglese automatico** per gli avvisi senza traduzione, segnalato nell'app; pulsante «Traduci ora» nel pannello.
- **Statistiche senza cookie** (contatori per giorno, pagina e lingua) e **registro errori** dai telefoni, nel tab «Stato» del pannello.
- **Carte per l'adozione** in `docs/adozione/`: delibera, redazione, informativa, accessibilità, messa a disposizione, registro dei trattamenti.

### Cambiato
- Eventi: le feste del calendario del Comune sostituiscono le date stimate.

## [0.3.1] · 2026-11-05

### Cambiato
- Leggibilità: titoli, schede, avvisi e date in Montserrat grassetto senza maiuscolo forzato; Cormorant Garamond resta solo nel marchio in alto e nei post 4:5 generati.
- Etichette maiuscole portate ad almeno 12 px; testi secondari, badge e barra in basso leggermente più grandi.

## [0.3.0] · 2026-11-05

### Aggiunto
- **Home a modalità**: ordinaria, inverno, Natale, estate, giorno di festa, allerta. Si sceglie da sola (data, allerta meteo arancione o rossa) o dal pannello; anteprime su `#home/<modalità>`.
- **Pannello di redazione** (`/admin.html`, Worker + D1): aperture invernali, avvisi con stato e storia, modalità e messaggio della home, registro delle modifiche. Accesso con password (PBKDF2), cookie firmato, blocco dopo 8 tentativi.
- **Aperti d'inverno**: timeline novembre-marzo per zona e in ordine alfabetico, filtri per categoria e «aperti oggi», importazione di un elenco.
- **Servizi del Comune per bisogno** (33 schede con link alle pagine ufficiali) e **Chi chiamo per…** (17 problemi, email di segnalazione già impostata).
- **Avvisi**: pagina dedicata, stato e storico, avvisi del sito del Comune importati dal feed RSS.
- **Allerta meteo** dal bollettino della Protezione Civile, **meteo e mare** da Open-Meteo: li scarica GitHub ogni 2 ore, il telefono non contatta siti terzi.
- **Regole in vigore oggi** (bruciatura, incendi, orari dei rifiuti, ordinanza balneare, ZTL).
- **Crea un post**: grafica 4:5 nello stile dei preset del Comune, anche partendo da un avviso.
- Eventi: filtri oggi, domani, fine settimana; «Aggiungi al calendario».
- Controllo settimanale automatico di dati in scadenza e link rotti (issue su GitHub).
- `docs/legale.md` (quadro legale) e `docs/redazione.md` (guida al pannello).

### Cambiato
- Grafica del design system «Comune di Positano»: Cormorant Garamond e Montserrat ospitati nell'app (niente Google Fonts), colori di categoria, fili rossi, angoli squadrati. **Solo tema chiaro.**
- Barra in basso: Oggi, Emergenze, Servizi, Muoversi, Tutto.

## [0.2.2] · 2026-11-05

### Cambiato
- Orari invernali: bus interni Mobility Amalfi Coast dal 1° novembre, SITA dal 2 novembre; Travelmar confermato fino a metà novembre.
- Carabinieri: numero confermato (089 875011).

## [0.2.1] · 2026-10-08

### Aggiunto
- Orari di ottobre 2026 dei tre bus interni Mobility Amalfi Coast (Montepertuso-Nocelle, interno, Praiano) e prossime corse in home, ordinate per orario.
- Orari della farmacia, cimitero comunale con orari stagionali, avviso di apertura straordinaria per i defunti (27/10-4/11), Croce Rossa con sede e telefono.

### Corretto
- Il secco si espone il mercoledì.
- Bus interno: biglietto 1,50 € (2 € a bordo), non 0,90 €.

## [0.2.0] · 2026-10-08

### Aggiunto
- **Home «Oggi a Positano»**: data e saluto in ora italiana, alba e tramonto calcolati sul telefono (senza rete), stagione, bottone 112, avvisi attivi (incendi, sentieri), rifiuti da esporre stasera, prossime partenze di traghetti e ultimo bus, targhe alterne del giorno, prossimi eventi.
- **Ricerca globale** su tutta la guida (tasto lente o «/»), tollerante ad accenti e plurali, con link diretto alla scheda.
- **Nuove sezioni**: «Da vedere» (chiesa, MAR, frazioni, torri, storia in sette date) e «Comune, uffici e regole» (orari, PEC, pagoPA, ZTL, ordinanza balneare, a chi segnalare cosa).
- **Schede con azioni**: chiama, mappa (Apple Maps, Android o OpenStreetMap), sito, email, PEC, condividi; fonte e data su ogni scheda; stato «attivo in questo periodo» per i servizi stagionali.
- **Rifiuti**: cosa si espone sera per sera nella settimana, glossario «dove lo butto?» con 18 voci colorate per frazione.
- **Eventi**: feste ricorrenti che passano da sole all'anno dopo, segnate «data dell'anno scorso, da confermare».
- Dati raccolti da fonti pubbliche (Comune, albo pretorio, ASL, SITA, Travelmar, CAI Monti Lattari, Guardia Costiera, ARPAC, stampa locale), ciascuno con fonte e data.
- Test senza dipendenze (`node --test tests/*.test.mjs`): funzioni del tempo e validazione dei dati (testi bilingui, date, coordinate, id). Eseguiti in CI.
- Scorciatoie dall'icona dell'app (Emergenze, Muoversi, Rifiuti).

### Cambiato
- Nuova grafica: mare profondo, calce e maiolica; icone SVG al posto delle emoji; tema scuro rivisto; testo più grande e tocchi da almeno 44 px.
- Barra in basso: Oggi · Emergenze · Muoversi · Rifiuti · Tutto. Il tasto indietro del telefono ora funziona fra le sezioni.
- «Trasporti» diventa «Arrivare e muoversi» (i vecchi link `#trasporti` funzionano ancora).

### Corretto
- Il service worker serviva JS e CSS dalla cache per sempre: gli aggiornamenti non arrivavano. Ora prima la rete (con 3 secondi di tolleranza) e poi la copia salvata.
- Gli eventi usavano la data UTC (dopo mezzanotte risultava ancora ieri) e una festa ricorrente passata restava con la data vecchia.
- Pagine interne senza titolo principale (h1) e gerarchia dei titoli saltata.
- Date mostrate in formato `2026-07-13`: ora «13 luglio 2026».

## [0.1.0] — 2026-07-13

### Aggiunto
- Scheletro PWA senza build: HTML/CSS/JS puro, installabile, offline-first (service worker).
- Sezioni: emergenze e numeri utili, trasporti, rifiuti (con glossario "dove lo butto?"), spiagge, sentieri, eventi, info progetto.
- Bilingue IT/EN con cambio lingua persistente.
- Dati in JSON bilingue con flag `verificato` e data di aggiornamento per sezione.
- Icona SVG, manifest, tema chiaro/scuro automatico.
- Documentazione: README, CONTRIBUTING, GOVERNANCE, codice di condotta, roadmap, guida deploy Cloudflare Pages, fonti dati.
- `publiccode.yml` per il futuro inserimento nel catalogo del riuso di Developers Italia.

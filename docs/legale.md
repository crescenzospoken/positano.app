# Positano.app: quadro legale

Perché un'app civica come questa resta inattaccabile, oggi da progetto civico e domani da servizio del Comune. Sintesi di lavoro, non parere legale: i punti segnati ⚖️ vanno confermati dal Segretario comunale.

## 1. Cosa fa e cosa non fa
- **Informa e indirizza, non eroga.** Pratiche, pagamenti, certificati, istanze restano sui canali ufficiali (sito del Comune, ANPR, pagoPA, SUE, SUAP, PEC). L'app porta il cittadino alla pagina giusta: nessun procedimento amministrativo passa da qui, quindi niente obblighi di protocollo, firma o conservazione.
- **L'atto con valore legale è quello dell'Albo pretorio** (art. 32 L. 69/2009: la pubblicità legale vale solo sul sito istituzionale). Dalla v0.6 l'app è solo una segnalazione: numero, oggetto originale, date e il bottone «Apri sull'Albo». Non riscrive, non riassume e non conserva gli atti oltre la pubblicazione. L'avviso in app è una notizia di servizio, come un post Instagram.
- **Nessuna sovrapposizione col sito del Comune**, che resta obbligatorio: l'app offre quello che lì non c'è (orari, mappa, farmacia, feste, numeri utili, notifiche per zona) e per il resto rimanda al sito. In fondo a ogni pagina: «Guida non ufficiale. Fanno fede il sito e l'Albo del Comune di Positano».
- **Ogni dato ha fonte e data.** Quello non confermato porta l'etichetta «Da verificare».

## 2. Flessibilità senza uffici in mezzo
- La home cambia da sola (inverno, Natale, estate, feste, allerta) o dal pannello in un minuto. Un avviso si pubblica, si aggiorna e si chiude dal telefono, con la storia visibile.
- È lo stesso livello di responsabilità dei canali social del Comune: comunicazione istituzionale, non atti. Chi pubblica è identificato, ogni modifica è nel registro (chi, cosa, quando, prima e dopo).
- ⚖️ Se il Comune adotta l'app, una delibera di Giunta indica l'ufficio responsabile dei contenuti e chi può accedere al pannello (come per i social).

## 3. Privacy (GDPR)
- Nessun account e nessun cookie per chi usa l'app. Le statistiche (v0.4) sono solo contatori per giorno, sezione e lingua: niente IP, niente identificativi, niente cookie, quindi nessun consenso necessario (art. 122 Codice privacy, linee guida Garante 10/6/2021 sui cookie analitici anonimi). Il registro errori salva solo messaggio tecnico e pagina. I caratteri sono ospitati nell'app (niente Google Fonts, che manda l'IP a Google: LG München, 20/1/2022). Meteo e allerte li scarica il server, non il telefono.
- L'IP della richiesta arriva comunque al server che ospita l'app (CGUE C-582/14, Breyer): l'informativa lo dice. Formula corretta: «non trattiamo dati personali conferiti dagli utenti».
- Il pannello usa un solo cookie tecnico per chi accede; password salvate solo come hash (PBKDF2), blocco dopo 8 tentativi.
- Notifiche push (v0.4): facoltative, chieste dal browser con il suo consenso esplicito. Si conservano solo l'indirizzo tecnico creato dal browser (pseudonimo) e la zona scelta; si cancellano con «Disattiva» o quando il servizio push le dà per scadute. Gli invii passano dai servizi push di Google, Apple o Mozilla (cifrati end-to-end, RFC 8291: loro non leggono il testo). ⚖️ Con l'adozione vanno nell'informativa e nel registro dei trattamenti (bozze in `docs/adozione/`).
- Elenco dei locali aperti: dati di attività economiche comunicati da loro stesse; nessun cellulare personale.

## 4. Parità di trattamento
- Nessun hotel, ristorante o negozio promosso. L'unica eccezione è il calendario delle aperture invernali, che è servizio pubblico (lo pubblica anche il Comune): tutti i locali che comunicano le date, per zona e in ordine alfabetico, senza foto, giudizi o posizioni a pagamento.

## 5. Accessibilità (L. 4/2004, linee guida AgID)
- Obiettivo WCAG 2.1 AA, verificato a ogni versione (axe-core e Lighthouse 100, prove su telefono). ⚖️ Con l'adozione serve la dichiarazione di accessibilità sul modello AgID e il meccanismo di feedback (già presente: link in fondo alle pagine).

## 6. Software libero e riuso (CAD artt. 68-69)
- Codice EUPL-1.2, `publiccode.yml` pronto per Developers Italia. Il Comune può adottarlo senza gara né convenzione: la licenza è il titolo giuridico. ⚖️ Serve la valutazione comparativa ex art. 68 (Allegato E delle linee guida AgID) e il trasferimento del repository a un'organizzazione GitHub del Comune.
- Donazione: non serve il notaio. Il codice è già pubblico con licenza aperta.
- Dati prodotti dal progetto in CC BY 4.0; dati di terzi con la loro licenza (Protezione Civile e Open-Meteo CC BY 4.0, citati in app).

## 7. Hosting
- Finché è un progetto civico: Cloudflare (gratuito) va bene.
- ⚖️ Da servizio del Comune vale il Regolamento ACN sul cloud: servizi qualificati. Cloudflare non risulta qualificato; l'app è statica più un piccolo database, quindi si sposta in giornata su un servizio qualificato (es. lo stesso fornitore del sito comunale). Il codice non cambia.

## 8. Conflitto d'interessi e trasparenza
- Il curatore è consigliere tecnico-amministrativo a titolo gratuito: l'adozione è a titolo gratuito e va motivata e pubblicata in Amministrazione trasparente (comunicato ANAC 5/6/2024), con dichiarazione di assenza di conflitto e separazione netta da eventuali futuri affidamenti di manutenzione.

## 9. Intelligenza artificiale (AI Act, art. 50)
- Molti testi sono stati preparati con l'AI e sono rivisti da persone: l'app lo dichiara nella pagina «Il progetto». I contenuti pubblicati dal pannello li scrive e li firma chi accede.
- L'AI (Workers AI di Cloudflare, modello Llama aperto, nessun dato personale) si usa in due punti, sempre dichiarati: bozza di avviso da un testo del Comune (la redazione controlla e pubblica: decide una persona) e traduzione inglese quando manca («Traduzione automatica» sotto il testo). Nessuna decisione automatizzata su persone (art. 22 GDPR non si applica).
- **«Chiedi all'app»** (v0.7): nella ricerca, embedding multilingue (bge-m3) scelgono fino a 3 schede esistenti. Il modello non scrive testo, le domande non si salvano, una riga lo dichiara (art. 50). Il 112 compare per regola fissa, senza AI. Misura e limiti in `docs/chiedi.md`.
- **Mai sugli atti** (v0.6): le spiegazioni automatiche dell'Albo sono state tolte. Un riassunto sbagliato di una delibera è il punto più facile da contestare, e la responsabilità di ciò che dice un assistente resta di chi lo pubblica (Moffatt c. Air Canada, 2024).
- ⚖️ Con l'adozione vale anche la L. 132/2025 sull'uso dell'AI nella pubblica amministrazione: funzionamento conoscibile e tracciabile, decisione e responsabilità di una persona. Il codice aperto e le bozze sempre approvate dalla redazione vanno in questa direzione.

## 10. Stemma
- Lo stemma è un segno del Comune: nell'app firma solo i contenuti dell'ente e il generatore di post per i canali del Comune. Non è il marchio dell'app finché un atto non la adotta.
- Nota: lo stemma del sito istituzionale ha lo scudo argento; quello dei preset Canva lo ha rosso. Va scelta la versione ufficiale (statuto comunale).

## 11. Fonti automatiche: solo istituzionali o sostituibili (v0.5)
- **Albo pretorio**: il Worker legge ogni 2 ore la pagina pubblica di consultazione del portale del Comune e ne conserva un archivio proprio (numero di registro, oggetto, categoria, date). Non scarica allegati. Non conserva le categorie che possono contenere nomi di privati: pubblicazioni di matrimonio, depositi alla casa comunale, elenchi delle opere abusive, determinazioni.
- Gli atti restano nell'app **solo finché sono in pubblicazione** e si cancellano dal database il giorno dopo (art. 124 TUEL; linee guida Garante 2014 sulla trasparenza: niente archivi paralleli di dati personali oltre i termini). Dalla v0.6 vale anche per le delibere del Consiglio: per sedute passate, delibere e verbali l'app rimanda all'Albo e ad Amministrazione trasparente del Comune.
- **Calendari di feste ed eventi**: collegati con un semplice link .ics pubblico, inserito e sostituibile dal pannello. Nessun legame con account o sistemi di terzi. L'app conserva solo titolo, date e luogo, mai la descrizione. Dal 5/11/2026 è collegato il calendario Google «Feste positanesi» (feste patronali, reso pubblico in sola lettura dal suo proprietario); va sostituito con un calendario del Comune all'adozione. **Attenzione**: non rendere pubblico un calendario su cui scrive Super Agenda, perché gli eventi creati dall'app del gruppo portano nella descrizione i nomi dei responsabili.
- **Proposte di avviso**: dai feed pubblici del sito del Comune o da testi incollati dalla redazione.
- **Nessun collegamento con Super Agenda** (strumento del gruppo di maggioranza): la v0.4 ne usava un ponte, rimosso nella v0.5 su indicazione del curatore per evitare ogni commistione con materiale politico. Lo storico caricato una tantum nella v0.5 (metadati pubblici di 25 atti del Consiglio) è stato tolto con la v0.6.
- Tutto il codice è aperto (EUPL-1.2): chiunque può verificare cosa si legge e cosa si conserva.

## 12. Notifiche e periodo elettorale (v0.6)
- **Solo servizio.** Chi invia sceglie un tipo: allerta, emergenza, acqua/luce/gas, strade e trasporti, rifiuti, chiusure di uffici o servizi. Il server rifiuta i testi con nomi, ruoli o temi politici (sindaco, assessore, consigliere, maggioranza, opposizione, elezioni, voto, candidati). «Ordinanza sindacale» resta ammessa.
- **Periodo elettorale** (L. 28/2000, art. 9: dalla convocazione dei comizi alla chiusura delle urne le amministrazioni non possono fare comunicazione istituzionale, salvo quella impersonale e indispensabile). Le date si impostano dal pannello. In quei giorni partono solo allerte, emergenze, acqua, luce, gas, strade e trasporti, e chi invia deve confermare che la comunicazione è impersonale e indispensabile. Il controllo è nel server, non solo nel pannello.
- ⚖️ Le notifiche oggi le gestisce il curatore a nome dello staff della Sindaca: con l'adozione la delibera indica l'ufficio responsabile e chi può inviare.
- ⚖️ Da valutare col Segretario se in periodo elettorale vadano sospesi anche gli avvisi in app non indispensabili (la stessa regola applicata alla pagina Avvisi).


## 13. Instagram del Comune (v0.8, in prova)
- **Cosa si legge**: solo i post pubblici dell'account Instagram del Comune (`@comunepositanoofficial`), con l'API ufficiale di Meta (Business Discovery). Niente scraping, niente login simulati.
- **Lettore**: serve un account Instagram professionale. **In prova si usa l'account business di CREO** (scelta del curatore, 8/12/2026): è un account commerciale, non politico, e non entra mai nei dati dell'app. **Va sostituito con un account apposito di Positano.app prima della pubblicazione.**
- **Cosa si conserva**: testo, link, data e indirizzi temporanei delle foto (scadono da soli), per 120 giorni. Le foto non si scaricano né si ripubblicano. Nessun dato su chi mette like o commenta.
- **AI**: un modello di Workers AI trascrive il testo nelle immagini (locandine, calendari) e ne ricava una bozza di avviso o di elenco aperture. Serve solo alla redazione: **nell'app non arriva nulla senza approvazione**, e la fonte resta il post del Comune.
- **Separazione**: nessun dato passa da o verso Super Agenda (§ 11). Il Worker legge solo il token del lettore.

/* Positano.app · regole delle notifiche push (v0.6).
   Le notifiche sono solo di servizio: niente nomi o ruoli politici, niente promozione.
   In periodo elettorale (L. 28/2000, art. 9) restano solo le comunicazioni impersonali e indispensabili:
   allerte, emergenze, interruzioni di acqua, luce e gas, strade e trasporti, con conferma esplicita di chi invia. */

export const TIPI = {
  allerta: 'Allerta meteo o protezione civile',
  emergenza: 'Emergenza',
  servizio: 'Acqua, luce o gas',
  strade: 'Strade, trasporti e ZTL',
  rifiuti: 'Raccolta rifiuti',
  chiusure: 'Chiusura di uffici o servizi pubblici'
};
export const TIPI_ELETTORALI = ['allerta', 'emergenza', 'servizio', 'strade'];
const POLITICA = /\b(sindac[oa]|vice ?sindac[oa]|assessor[ei]|assessora|consiglier[ei]|consigliera|maggioranza|opposizione|elezion[ei]|vot[oa]|votate|candidat[oi]|candidata|lista civica)\b/i;

/* periodo: { dal, al } in AAAA-MM-GG oppure null. Restituisce null se va bene, altrimenti il messaggio d'errore. */
export function inPeriodoElettorale(periodo, oggi) {
  return !!(periodo && periodo.dal && periodo.al && oggi >= periodo.dal && oggi <= periodo.al);
}
export function controllaNotifica(v, periodo, oggi) {
  if (!TIPI[v.tipo]) return 'Scegli il tipo: le notifiche sono solo di servizio';
  if (POLITICA.test(v.titolo + ' ' + (v.testo || ''))) return 'Le notifiche non portano nomi, ruoli o temi politici: scrivi solo il servizio (cosa, dove, quando)';
  if (inPeriodoElettorale(periodo, oggi)) {
    if (TIPI_ELETTORALI.indexOf(v.tipo) === -1) return 'Periodo elettorale fino al ' + periodo.al + ': si inviano solo allerte, emergenze, acqua, luce, gas, strade e trasporti (L. 28/2000, art. 9)';
    if (!v.indispensabile) return 'Periodo elettorale: conferma che la comunicazione è impersonale e indispensabile (L. 28/2000, art. 9)';
  }
  return null;
}

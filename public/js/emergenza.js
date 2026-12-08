/* Positano.app · regola fissa per le emergenze, condivisa fra app (anche offline) e server.
   Nessun modello: se la domanda contiene una di queste parole, la scheda del 112 va in cima. */
/* Parole di emergenza in 5 lingue. Meglio un 112 in più che uno in meno: nessuna parola generica come «aiuto» o «help». */
export const EMERGENZA = new RegExp('(^|[^a-zà-ÿ])(' + [
  'emergenz', 'soccors', 'ambulanz', 'incident', 'infart', 'malore', 'svenut', 'incendi', 'a fuoco', 'fiamme', 'annega', 'ferit', 'sangue', 'aggression', 'rapina', 'scompars', 'frana', 'terremot', 'respir', 'soffoc', 'dolore al petto', 'ictus', 'convulsion', 'avvelen', 'overdose', 'anafilass', 'reazione allergica', 'crisi epilettica', 'non si sveglia',
  'emergency', 'ambulance', 'accident', 'heart attack', 'unconscious', 'on fire', 'fire brigade', 'firefighter', 'drown', 'injur', 'bleeding', 'robbery', 'missing person', 'lost child', 'landslide', 'earthquake', 'breathe', 'breathing', 'chok', 'chest pain', 'stroke', 'seizure', 'poison', 'anaphyla', 'allergic reaction', 'collapsed', 'not waking',
  'notfall', 'krankenwagen', 'unfall', 'herzinfarkt', 'bewusstlos', 'feuerwehr', 'brennt', 'ertrink', 'verletz', 'überfall', 'erdbeben', 'atmet', 'atemnot', 'erstick', 'brustschmerz', 'schlaganfall', 'krampfanfall', 'vergift',
  'urgence', 'secours', 'blessé', 'blesse', 'incendie', 'noyade', 'malaise', 'séisme', 'respire', 'étouff', 'etouff', 'douleur thoracique', 'avc', 'convulsion', 'empoison', 'intoxication',
  'emergencia', 'ambulancia', 'accidente', 'herido', 'ahoga', 'desmay', 'terremoto', 'socorro', 'respira', 'asfixi', 'atragant', 'dolor de pecho', 'ictus', 'convulsi', 'envenen', 'intoxicaci',
  '112', '118', '115', '113', '1530'
].join('|') + ')', 'i');
export function eEmergenza(q) { return EMERGENZA.test(String(q || '').toLowerCase()); }

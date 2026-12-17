// Betriebsdaten an EINER Stelle. Anzeige, JSON-LD und Statuslogik lesen hieraus.
// Quellen stehen in _unterlagen/FAKTEN.md. Was null ist, erscheint auf der Seite als Platzhalter.
// Nach Änderungen: node tools/seiten.mjs (schreibt die HTML-Seiten neu).

export const DATEN = {
  name: 'Reit- und Fahrverein Bliesen e.V.',
  nameKurz: 'RuFV Bliesen',
  claim: 'Tradition. Leidenschaft. Gemeinschaft.',
  domain: 'https://www.rufv-bliesen.de', // vor dem Livegang bestätigen
  adresse: { strasse: 'Im Schlangenthal 1', plz: '66606', ort: 'St. Wendel', ortsteil: 'Bliesen', region: 'Saarland', land: 'DE' },
  geo: { lat: 49.489986, lng: 7.124942 },

  // Allgemeiner Kontakt, Pension, Verein (laut Impressum und Vorstandsliste)
  telefon: { anzeige: '0171 8454927', tel: '+491718454927', person: 'Andreas Giebel', funktion: 'Vorsitzender' },
  // Location und Feiern (laut Vereinsflyer 2026)
  telefonLocation: { anzeige: '0174 2469600', tel: '+491742469600', person: 'Karolin Stein-Ludes', funktion: 'Vorsitzende' },
  email: 'rufv-bliesen@gmx.de',
  kanaele: [{ name: 'Facebook', url: 'https://www.facebook.com/rufvbliesen.de', handle: 'rufvbliesen.de' }],

  // Bediente Kontaktwege laut Steckbrief: Telefon, E-Mail, Rückruf-Wunsch. Kein WhatsApp.
  whatsapp: null,
  // Telefonische Erreichbarkeit: nicht bestätigt -> Platzhalter. Format: { 1: { ab: '17:00', bis: '20:00' }, ... } (0 = Sonntag)
  erreichbarkeit: null,
  // Zugesagte Antwortzeit: nicht bestätigt -> Platzhalter, keine Zusage
  antwortzeit: null,
  // Freie Boxen: die alte Seite sagt „frei“, aber undatiert -> null = „bitte anfragen“
  freieBoxen: null,
  // Pensionspreise: „auf Anfrage“ (Quelle: Beiträge-Seite). Richtpreise hier eintragen, z. B. { L: 'ab … €', XL: 'ab … €' }
  pensionspreise: null,

  routeUrl: 'https://www.google.com/maps/dir/?api=1&destination=Im+Schlangenthal+1%2C+66606+St.+Wendel-Bliesen',
  appleKartenUrl: 'https://maps.apple.com/?daddr=Im+Schlangenthal+1,+66606+St.+Wendel&dirflg=d',
  formularEndpunkt: '/reitverein-vorschau/api/anfrage', // Cloudflare Worker (Testmodus), siehe worker/
};

// Telefon-Erreichbarkeit jetzt? (Europe/Berlin). Ohne bestätigte Zeiten: null = unbekannt.
export function erreichbarJetzt(jetzt = new Date()) {
  if (!DATEN.erreichbarkeit) return null;
  const teile = Object.fromEntries(new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(jetzt).map((p) => [p.type, p.value]));
  const wt = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'].indexOf(teile.weekday.replace('.', ''));
  const min = +teile.hour * 60 + +teile.minute;
  const z = DATEN.erreichbarkeit[wt];
  if (!z) return false;
  const [a, b] = [z.ab, z.bis].map((s) => s.split(':').reduce((h, m) => +h * 60 + +m));
  return b > a ? min >= a && min < b : min >= a || min < b; // auch über Mitternacht
}

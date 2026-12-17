// Wechselnde Inhalte: Stationen, Leistungen, Preise, Termine, Vorstand, Galerie, FAQ.
// Hier in Minuten änderbar, danach: node tools/seiten.mjs
// platzhalter: '…' bedeutet: Angabe fehlt noch (erscheint gelb mit dem Schalter „Platzhalter zeigen“).

// Rundgang über die Anlage (Startseite, 3D-Bühne). Bahnbuchstaben wie am Dressurviereck.
export const STATIONEN = [
  { id: 'box', buchstabe: 'A', titel: 'Ihre Box', text: 'Zwei Größen zur Wahl: Box L mit 3,5 × 3,0 m und Box XL mit 3,5 × 4,5 m. Welche passt, entscheiden Sie mit uns vor Ort.', bild: 'stallgasse', alt: 'Stallgasse mit Boxen aus Holz und Gitter, Licht fällt durch das Dach', link: ['/reitverein-vorschau/pension.html#boxen', 'Boxen L und XL ansehen'], kamera: 'stall' },
  { id: 'stallgasse', buchstabe: 'K', titel: 'Stallgasse, Sattelkammer, Waschbox', text: 'Eine großzügige Sattelkammer für Sattel und Trense, eine geräumige Waschbox und ein Pferdesolarium für nasse Wintertage.', bild: null, platzhalter: 'Foto folgt: Sattelkammer und Waschbox', link: ['/reitverein-vorschau/pension.html#leistungen', 'Alles, was dazugehört'], kamera: 'gasse' },
  { id: 'halle', buchstabe: 'E', titel: 'Reithalle 20 × 40 m', text: 'Spezialboden, neue Bande, Schiebetüren und Lichtband – 2015 renoviert. Für Einsteller ist die Anlagennutzung inklusive.', bild: 'reithalle', alt: 'Reithalle innen mit Holzbindern und drei Reitern', link: ['/reitverein-vorschau/anlage.html#plaetze', 'Halle und Plätze'], kamera: 'halle' },
  { id: 'aussenplatz', buchstabe: 'H', titel: 'Außenplatz 40 × 80 m', text: 'Sand, Bahnbuchstaben, Platz für Dressur und Springen – und an Turniertagen für Zuschauer.', bild: 'aussenplatz-springen', alt: 'Außenplatz mit Sandboden, Hindernissen und Reitern', link: ['/reitverein-vorschau/anlage.html#plaetze', 'Außenplatz ansehen'], kamera: 'platz' },
  { id: 'fahrplatz', buchstabe: 'C', titel: 'Fahrplatz 40 × 100 m', text: 'Wiese für Gespanne und Fahrer. Fahrsport hat im Verein Tradition – von der Deutschen Jugendmeisterschaft Fahren 2014 bis zum Mehrspänner-Sieg in Cuts.', bild: 'fahrsport-gelbe-raeder', alt: 'Einspänner mit gelben Rädern im Dressurviereck', link: ['/reitverein-vorschau/verein.html#fahrsport', 'Fahrsport in Bliesen'], kamera: 'fahrplatz' },
  { id: 'koppel', buchstabe: 'M', titel: 'Koppeln und Gelände', text: 'Ganzjährig Koppelgang möglich, dazu Gelände zum Ausreiten.', bild: 'koppel-schimmel', alt: 'Schimmel auf der Weide im Gegenlicht', link: ['/reitverein-vorschau/pension.html#koppel', 'Koppel und Gelände'], kamera: 'koppel' },
  { id: 'traenke', buchstabe: 'B', titel: 'Zur Tränke', text: 'Das Vereinsheim mit Restaurant und Terrasse, Location für Geburtstage, Familienfeiern und Firmenevents. Und gerade jetzt auf der Suche nach neuen Gastgebern.', bild: 'traenke-aussen', alt: 'Vereinsheim Zur Tränke mit Holzfassade und Terrasse', link: ['/reitverein-vorschau/traenke.html', 'Zur Tränke: Pächter gesucht'], kamera: 'traenke' },
];

// Pension: Leistungen (belegt: alte Pensionsseite) und offene Punkte
export const LEISTUNGEN = [
  { titel: 'Anlagennutzung inklusive', text: 'Reithalle 20 × 40 m, Außenplatz 40 × 80 m und Fahrplatz 40 × 100 m.' },
  { titel: 'Großzügige Sattelkammer', text: 'Platz für Sattel, Trense, Decken und Putzzeug.' },
  { titel: 'Geräumige Waschbox', text: 'Abspritzen nach dem Training, Mähne waschen vor dem Turnier.' },
  { titel: 'Pferdesolarium', text: 'Zum Trocknen und Aufwärmen in der kalten Jahreszeit.' },
  { titel: 'Koppeln, ganzjährig', text: 'Koppelgang ist das ganze Jahr über möglich.' },
  { titel: 'Gelände zum Ausreiten', text: 'Ausreiten direkt von der Anlage aus.' },
  { titel: 'Fütterung und Einstreu', text: null, platzhalter: 'Fütterung (Heu, Kraftfutter, Zeiten) und Einstreu folgen' },
  { titel: 'Misten und Betreuung', text: null, platzhalter: 'Wer mistet, wer schaut nach den Pferden – folgt' },
];

export const BOXEN = {
  L: { name: 'Box L', breite: 3.5, tiefe: 3.0, text: 'Die klassische Pensionsbox für Pferde bis mittlerer Größe.' },
  XL: { name: 'Box XL', breite: 3.5, tiefe: 4.5, text: 'Anderthalbmal so tief – für große Pferde oder alle, die gern viel Raum haben.' },
};

// Beiträge und Anlagennutzung (belegt, gültig ab 01.10.2023, inkl. MwSt.)
export const PREISE_STAND = 'gültig ab 01.10.2023, inkl. MwSt.';
export const BEITRAEGE = [
  ['Kinder und Jugendliche bis 18 Jahre', '20 €'],
  ['Erwachsene', '50 €'],
  ['Ehepaare', '65 €'],
  ['Familien mit Kindern bis 18 Jahre', '80 €'],
];
export const ANLAGENNUTZUNG = [
  ['Mitglieder, je Stunde', '5 €'],
  ['Mitglieder, je Monat', '30 €'],
  ['Mitglieder, halbjährlich (April–September oder Oktober–März)', '110 €'],
  ['Mitglieder, jährlich', '160 €'],
  ['Nichtmitglieder, je Stunde', '8 €'],
  ['Nichtmitglieder bei öffentlichen Reitstunden und Lehrgängen, je Stunde', '5 €'],
];

// Vermietung der Plätze (belegt)
export const VERMIETUNG = [
  ['Dressurviereck', '20 × 40 m und 20 × 60 m, mit Bahnbuchstaben'],
  ['Fahrviereck', '40 × 80 m und 40 × 100 m'],
  ['Reithalle', 'für Lehrgänge und Kurse – Konditionen auf Anfrage'],
];

// Termine: Der Terminplaner 2025 nannte nur Monate. Hier die Termine 2027 eintragen: { datum: '2027-06-12', titel: '…', ort: '…' }
export const TERMINE = [];
export const TERMINE_WIEDERKEHREND = [
  ['September/Oktober', 'Helferfest'],
  ['November/Dezember', 'Glühwein-Wanderung'],
  ['Dezember', 'Weihnachtsfeier'],
];

// Turniere und Erfolge (belegt)
export const TURNIERE = [
  ['2024', 'Westernturnier', 'Ausschreibung auf der bisherigen Vereinsseite'],
  ['2019', 'Fahrturnier und Springturnier', 'Reitanlage Bliesen'],
  ['2018', 'Dressurturnier', 'Reitanlage Bliesen'],
  ['2014', 'Deutsche Jugendmeisterschaft Fahren', '7. bis 10. August'],
  ['', 'Traditionsturnier in Cuts (Frankreich)', 'Vereinsmitglieder gewinnen den Mehrspänner-Wettbewerb gegen Teilnehmer aus 12 Nationen'],
];

export const VORSTAND = [
  { name: 'Andreas Giebel', amt: 'Vorsitzender' },
  { name: 'Karolin Stein-Ludes', amt: 'Vorsitzende' },
  { name: 'Ingrid Waschbusch', amt: 'Vorsitzende' },
  { name: 'Saskia Alles', amt: 'Beisitzerin' },
  { name: 'Karima Backes', amt: 'Beisitzerin' },
  { name: 'Karl-Heinz Ludes', amt: 'Beisitzer' },
  { name: 'Daniela Morsch', amt: 'Beisitzerin' },
  { name: 'Marion Wilbois', amt: 'Beisitzerin' },
];

export const SPONSOREN = [
  { name: 'Autohaus Albrecht', url: 'https://www.autohaus-albrecht.com' },
  { name: 'Kreissparkasse St. Wendel', url: 'https://www.kskwnd.de' },
];

// Galerie: stamm (aus assets/img), Format (quer|hoch|breit), Bildunterschrift (Ort/Jahr nur wenn belegt)
export const GALERIE = [
  { stamm: 'fahrsport-gelbe-raeder', format: 'breit', alt: 'Einspänner mit schwarzem Pferd und gelben Rädern im Viereck', text: 'Fahrsport-Dressur, Fotogalerie des Vereins' },
  { stamm: 'stallgasse', format: 'quer', alt: 'Stallgasse mit Boxen', text: 'Stallgasse der Pensionsboxen' },
  { stamm: 'reithalle', format: 'quer', alt: 'Reithalle innen mit Holzbindern', text: 'Reithalle 20 × 40 m' },
  { stamm: 'fahrsport-haflinger-front', format: 'quer', alt: 'Haflinger-Zweispänner frontal', text: 'Haflinger im Zweispänner' },
  { stamm: 'dressur-schimmel', format: 'quer', alt: 'Dressurreiterin auf Schimmel auf dem Außenplatz', text: 'Dressur auf dem Außenplatz' },
  { stamm: 'fahrsport-trab', format: 'breit', alt: 'Braunes Pferd im starken Trab vor der Kutsche', text: 'Fahrsport, Fotogalerie des Vereins' },
  { stamm: 'springen-oxer', format: 'quer', alt: 'Pferd und Reiter über einem Hindernis', text: 'Springen auf dem Außenplatz' },
  { stamm: 'aussenplatz-springen', format: 'quer', alt: 'Außenplatz mit Parcours und Reitern', text: 'Außenplatz 40 × 80 m' },
  { stamm: 'fahrsport-fuchs', format: 'quer', alt: 'Fuchs vor einer Kutsche im Trab', text: 'Fahrsport, Fotogalerie des Vereins' },
  { stamm: 'reitergruppe', format: 'quer', alt: 'Reitergruppe in einer Reihe auf dem Außenplatz', text: 'Reiterinnen und Reiter auf dem Außenplatz' },
  { stamm: 'fahrsport-zweispaenner', format: 'quer', alt: 'Braunes Pferd vor einer Kutsche mit zwei Personen', text: 'Fahrsport, Fotogalerie des Vereins' },
  { stamm: 'vierspaenner-publikum', format: 'quer', alt: 'Vierspänner vor Publikum am Hang', text: 'Fahrturnier mit Publikum' },
  { stamm: 'dressur-aussenplatz', format: 'quer', alt: 'Dressurpferd im Trab am Bahnbuchstaben B', text: 'Dressur am Bahnbuchstaben B' },
  { stamm: 'fahrsport-rappe', format: 'quer', alt: 'Rappe vor einer Kutsche mit gelben Rädern', text: 'Fahrsport, Fotogalerie des Vereins' },
  { stamm: 'zweispaenner-schwarz', format: 'quer', alt: 'Zwei Rappen vor einer Kutsche im Gelände', text: 'Zweispänner im Gelände' },
  { stamm: 'mehrspaenner-cuts', format: 'quer', alt: 'Mehrspänner vor einem Schloss', text: 'Mehrspänner beim Traditionsturnier in Cuts (Frankreich)' },
  { stamm: 'fahrsport-haflinger', format: 'quer', alt: 'Haflinger-Zweispänner im Trab', text: 'Haflinger im Zweispänner' },
];

export const FAQ = [
  { id: 'groesse', frage: 'Welche Boxengrößen gibt es?', antwort: 'Zwei: Box L mit 3,5 × 3,0 Metern und Box XL mit 3,5 × 4,5 Metern. Welche gerade frei ist, sagen wir Ihnen bei der Anfrage.' },
  { id: 'preis', frage: 'Was kostet ein Pensionsplatz?', antwort: 'Den Pensionspreis nennen wir auf Anfrage – je nach Box und Wünschen.', platzhalter: 'Richtpreis für Box L und XL folgt' },
  { id: 'inklusive', frage: 'Was ist im Pensionsplatz enthalten?', antwort: 'Die Nutzung der ganzen Anlage: Reithalle 20 × 40 m, Außenplatz 40 × 80 m, Fahrplatz 40 × 100 m. Dazu Sattelkammer, Waschbox, Pferdesolarium und Koppeln.' },
  { id: 'koppel', frage: 'Kommt mein Pferd auf die Koppel?', antwort: 'Ja, Koppelgang ist ganzjährig möglich.', platzhalter: 'Weidezeiten und Gruppen folgen' },
  { id: 'gast', frage: 'Kann ich die Anlage auch als Gast nutzen?', antwort: 'Ja. Nichtmitglieder zahlen 8 € je Stunde und Pferd, bei öffentlichen Reitstunden und Lehrgängen 5 €. Mitglieder zahlen 5 € je Stunde oder pauschal 30 € im Monat, 110 € im Halbjahr oder 160 € im Jahr.' },
  { id: 'mitglied', frage: 'Was kostet die Mitgliedschaft im Verein?', antwort: 'Im Jahr 20 € für Kinder und Jugendliche bis 18, 50 € für Erwachsene, 65 € für Ehepaare und 80 € für Familien mit Kindern bis 18.' },
  { id: 'miete', frage: 'Kann man Plätze für Lehrgänge oder Turniere mieten?', antwort: 'Ja: das Dressurviereck in 20 × 40 und 20 × 60 Metern und das Fahrviereck in 40 × 80 und 40 × 100 Metern. Fragen Sie uns, wir machen Ihnen ein Angebot.' },
  { id: 'anfahrt', frage: 'Wo genau liegt die Anlage?', antwort: 'Im Schlangenthal 1 in 66606 St. Wendel-Bliesen.' },
];

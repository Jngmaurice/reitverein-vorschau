// Sonnenstand über der Anlage in Bliesen (Algorithmus nach SunCalc, V. Agafonkin, BSD-Lizenz – hier vereinfacht nachgebaut).
// Anzeige in Europe/Berlin. Test: ?zeit=2026-12-24T18:30 (Ortszeit Berlin)
import { DATEN } from './daten.js';

const PI = Math.PI, rad = PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, e = rad * 23.4397;
const toDays = (d) => d.valueOf() / dayMs - 0.5 + J1970 - J2000;
const fromJulian = (j) => new Date((j + 0.5 - J1970) * dayMs);
const decl = (l) => Math.asin(Math.sin(e) * Math.sin(l));
const ra = (l) => Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l));
const M_ = (d) => rad * (357.5291 + 0.98560028 * d);
const L_ = (M) => M + rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + rad * 102.9372 + PI;

export function sonnenstand(datum, lat = DATEN.geo.lat, lng = DATEN.geo.lng) {
  const lw = rad * -lng, phi = rad * lat, d = toDays(datum);
  const L = L_(M_(d)), dec = decl(L);
  const H = rad * (280.16 + 360.9856235 * d) - lw - ra(L);
  return {
    azimut: Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)), // von Süden, nach Westen positiv
    hoehe: Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H)),
  };
}

export function sonnenzeiten(datum, lat = DATEN.geo.lat, lng = DATEN.geo.lng) {
  const lw = rad * -lng, phi = rad * lat, d = toDays(datum), J0 = 0.0009;
  const n = Math.round(d - J0 - lw / (2 * PI));
  const ds = J0 + lw / (2 * PI) + n;
  const M = M_(ds), L = L_(M), dec = decl(L);
  const transit = (x) => J2000 + x + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const Jnoon = transit(ds);
  const w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
  const Jset = transit(J0 + (w + lw) / (2 * PI) + n);
  return { auf: fromJulian(Jnoon - (Jset - Jnoon)), unter: fromJulian(Jset), mittag: fromJulian(Jnoon) };
}

// ?zeit=2026-12-24T18:30 als Berliner Ortszeit deuten
export function jetzt() {
  const p = new URLSearchParams(location.search).get('zeit');
  if (!p || !/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(p)) return new Date();
  const naiv = new Date(p + 'Z');
  const versatz = berlinVersatz(naiv);
  return new Date(naiv.valueOf() - versatz);
}
function berlinVersatz(d) {
  const t = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map((x) => [x.type, x.value]));
  return Date.UTC(+t.year, +t.month - 1, +t.day, +t.hour, +t.minute) - Math.floor(d.valueOf() / 60000) * 60000;
}
const uhr = (d) => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(d);
const dauer = (ms) => { const m = Math.round(ms / 60000); const h = Math.floor(m / 60); return h ? `${h} Std. ${m % 60} Min.` : `${m} Min.`; };

// Sonnenzeiten des Berliner Kalendertags von d (auch kurz nach Mitternacht richtig)
export function tageszeiten(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map((x) => [x.type, x.value]));
  return sonnenzeiten(new Date(Date.UTC(+p.year, +p.month - 1, +p.day, 11, 0)));
}

export function statusText(t = jetzt()) {
  const z = tageszeiten(t);
  if (t < z.auf) return `In Bliesen ist es ${uhr(t)} Uhr. Die Sonne geht um ${uhr(z.auf)} Uhr über den Koppeln auf.`;
  if (t < z.unter) return `In Bliesen ist es ${uhr(t)} Uhr. Sonnenuntergang über den Koppeln um ${uhr(z.unter)} Uhr – noch ${dauer(z.unter - t)} Tageslicht.`;
  const morgen = tageszeiten(new Date(t.valueOf() + dayMs));
  return `In Bliesen ist es ${uhr(t)} Uhr. Die Sonne ist untergegangen, morgen geht sie um ${uhr(morgen.auf)} Uhr auf.`;
}

function zeigen() {
  document.querySelectorAll('[data-sonne-text]').forEach((el) => { el.textContent = statusText(); });
}
if (typeof document !== 'undefined' && document.querySelector('[data-sonne-text]')) {
  zeigen();
  if (!new URLSearchParams(location.search).has('zeit')) setInterval(zeigen, 30000);
}

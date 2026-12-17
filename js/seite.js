// Seitenweite Logik: Menü, Kopf, Aktionsleiste, Platzhalter-Schalter, Einblenden, ?to=
const html = document.documentElement;
const params = new URLSearchParams(location.search);
const quick = params.has('quick');
const reduziert = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Menü ----------
const knopf = document.querySelector('.menue-knopf');
const nav = document.getElementById('hauptmenue');
const desktop = matchMedia('(min-width: 64rem)');
function menue(offen) {
  knopf?.setAttribute('aria-expanded', String(offen));
  knopf?.querySelector('span') && (knopf.querySelector('span').textContent = offen ? 'Schließen' : 'Menü');
  nav?.classList.toggle('ist-offen', offen);
  if (nav) nav.inert = !offen && !desktop.matches;
  document.body.style.overflow = offen && !desktop.matches ? 'hidden' : '';
}
if (knopf && nav) {
  menue(false);
  knopf.addEventListener('click', () => menue(knopf.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && knopf.getAttribute('aria-expanded') === 'true') { menue(false); knopf.focus(); } });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) menue(false); });
  desktop.addEventListener('change', () => menue(false));
}

// ---------- Kopf: Linie beim Scrollen ----------
const kopf = document.querySelector('[data-kopf]');
const kopfAktion = document.querySelector('.kopf__aktion');
addEventListener('scroll', () => kopf?.classList.toggle('ist-gescrollt', scrollY > 8), { passive: true });

// ---------- Aktionsleiste und Primär-Wechsel im Kopf ----------
const leiste = document.querySelector('[data-aktionsleiste]');
const heroKnopf = document.querySelector('[data-hero-primaer]');
const fuss = document.querySelector('[data-fuss]');
const kontaktBereich = document.querySelector('#formular, #anfrage');
let heroSichtbar = !!heroKnopf, fussSichtbar = false, kontaktSichtbar = false, eingabe = false;
function leisteAktualisieren() {
  const verstecken = heroSichtbar || fussSichtbar || kontaktSichtbar || eingabe;
  if (leiste) { leiste.classList.toggle('ist-versteckt', verstecken); leiste.inert = verstecken; }
  kopfAktion?.classList.toggle('ist-primaer', !heroSichtbar && !fussSichtbar);
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) {
      if (e.target === heroKnopf) heroSichtbar = e.isIntersecting;
      if (e.target === fuss) fussSichtbar = e.isIntersecting;
      if (e.target === kontaktBereich) kontaktSichtbar = e.isIntersecting;
    }
    leisteAktualisieren();
  }, { threshold: 0 });
  [heroKnopf, fuss, kontaktBereich].filter(Boolean).forEach((el) => io.observe(el));
}
document.addEventListener('focusin', (e) => { if (e.target.matches('input, select, textarea')) { eingabe = true; leisteAktualisieren(); } });
document.addEventListener('focusout', () => { eingabe = false; leisteAktualisieren(); });
leisteAktualisieren();

// ---------- Platzhalter-Schalter ----------
const schalter = document.querySelector('[data-platzhalter-schalter]');
schalter?.addEventListener('click', () => {
  const an = !html.classList.contains('zeige-platzhalter');
  html.classList.toggle('zeige-platzhalter', an);
  schalter.setAttribute('aria-pressed', String(an));
  schalter.textContent = an ? `Platzhalter ausblenden (${document.querySelectorAll('[data-platzhalter]').length})` : 'Platzhalter zeigen';
});

// ---------- Einblenden (erst nach dem ersten Layout) ----------
if (!quick && !reduziert.matches && 'IntersectionObserver' in window) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const ziele = document.querySelectorAll('.station, .leistungen li, .boxplan, .plaetze li, .chronik li');
    ziele.forEach((el) => el.setAttribute('data-einblenden', ''));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ist-sichtbar'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    ziele.forEach((el) => io.observe(el));
  }));
} else {
  document.querySelectorAll('.station').forEach((el) => el.classList.add('ist-sichtbar'));
}

// ---------- ?to=abschnitt ----------
const to = params.get('to');
if (to) { const ziel = document.getElementById(to); if (ziel) requestAnimationFrame(() => ziel.scrollIntoView({ behavior: 'instant', block: 'start' })); }

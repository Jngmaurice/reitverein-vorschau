// Box-Konfigurator: Stockmaß -> maßstäbliche Grundrisse, Mindestfläche nach BMEL-Leitlinien, Empfehlung -> vorausgefüllte Anfrage
import { grundrissSvg, passt } from './grundriss.js';

const form = document.querySelector('[data-finder]');
if (form) {
  const regler = form.querySelector('#f-stockmass');
  const wert = form.querySelector('[data-finder-wert]');
  const ergebnis = form.querySelector('[data-finder-ergebnis]');
  const zahl = (x, n = 2) => x.toFixed(n).replace('.', ',');
  let vomNutzer = false;
  form.querySelectorAll('input[name=box]').forEach((r) => r.addEventListener('change', () => { vomNutzer = true; }));

  function aktualisieren() {
    const cm = +regler.value, wh = cm / 100;
    wert.textContent = `${cm} cm`;
    const soll = (2 * wh) ** 2;
    const ok = {};
    for (const box of ['L', 'XL']) {
      const p = passt(box, wh); ok[box] = p.ok;
      const fig = form.querySelector(`[data-box="${box}"]`);
      fig.querySelector('svg').outerHTML = grundrissSvg(box, wh);
      fig.classList.toggle('ist-zu-klein', !p.ok);
      const u = form.querySelector(`[data-finder-urteil="${box}"]`);
      u.textContent = p.ok ? 'passt' : 'zu klein';
      u.classList.toggle('ist-ok', p.ok); u.classList.toggle('ist-zu-klein', !p.ok);
    }
    const empfehlung = ok.L ? 'Box L' : ok.XL ? 'Box XL' : null;
    ergebnis.textContent = empfehlung
      ? `Bei ${cm} cm Stockmaß braucht Ihr Pferd mindestens ${zahl(soll)} m². ${ok.L ? 'Beide Boxen passen – Box L reicht, Box XL bietet mehr Raum.' : 'Empfehlung: Box XL.'}`
      : `Bei ${cm} cm Stockmaß braucht Ihr Pferd mindestens ${zahl(soll)} m². Sprechen Sie uns an.`;
    if (!vomNutzer) form.querySelector(`input[name=box][value="${ok.L ? 'L' : 'XL'}"]`).checked = true;
  }
  regler.addEventListener('input', aktualisieren);
  aktualisieren();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const q = new URLSearchParams({ box: d.get('box'), stockmass: d.get('stockmass'), nutzung: d.get('nutzung') });
    location.href = `/reitverein-vorschau/pension.html?${q}#anfrage`;
  });
}

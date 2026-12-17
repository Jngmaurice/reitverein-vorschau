// Formulare: Schritte, Prüfung beim Verlassen, Live-Boxenschild, Vorbelegung aus der Adresse, Testmodus.
// Testmodus: localhost, 127.0.0.1 und *-vorschau.* senden NICHTS und zeigen „Entwurf – Versand ist noch nicht aktiv“.
const TESTMODUS = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /-vorschau\.|vorschau/.test(location.hostname) || location.hostname.endsWith('.github.io');
const params = new URLSearchParams(location.search);
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

const MELDUNG = {
  name: 'Bitte geben Sie Ihren Namen an.',
  kontakt: 'Bitte geben Sie eine Telefonnummer oder eine E-Mail-Adresse an, damit wir antworten können.',
  email: 'Diese E-Mail-Adresse sieht nicht vollständig aus – bitte prüfen (z. B. name@beispiel.de).',
  telefon: 'Bitte prüfen Sie die Telefonnummer (nur Ziffern, Leerzeichen, + und /).',
  stockmass: 'Bitte ein Stockmaß zwischen 80 und 200 cm angeben – oder das Feld leer lassen.',
};

function fehler(feld, text) {
  const box = document.getElementById(feld.getAttribute('aria-describedby')?.split(' ').find((id) => id.endsWith('-fehler')));
  feld.setAttribute('aria-invalid', text ? 'true' : 'false');
  if (box) { box.textContent = text || ''; box.hidden = !text; }
  return !text;
}

function pruefe(feld, form) {
  const v = feld.value.trim();
  if (feld.name === 'name') return fehler(feld, v ? '' : MELDUNG.name);
  if (feld.name === 'telefon' || feld.name === 'email') {
    const tel = form.querySelector('[name=telefon]'), mail = form.querySelector('[name=email]');
    const t = tel.value.trim(), m = mail.value.trim();
    let okT = true, okM = true;
    if (!t && !m) { fehler(tel, MELDUNG.kontakt); fehler(mail, ''); mail.setAttribute('aria-invalid', 'true'); return false; }
    if (t && !/^[+\d][\d\s/()-]{5,}$/.test(t)) okT = fehler(tel, MELDUNG.telefon); else fehler(tel, '');
    if (m && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) okM = fehler(mail, MELDUNG.email); else fehler(mail, '');
    return okT && okM;
  }
  if (feld.name === 'stockmass') return fehler(feld, !v || (+v >= 80 && +v <= 200) ? '' : MELDUNG.stockmass);
  return true;
}

function initFormular(form) {
  const start = form.querySelector('[data-startzeit]');
  if (start) start.value = String(Date.now());
  const felder = () => [...form.querySelectorAll('[name=name], [name=telefon], [name=email], [name=stockmass]')];
  // Prüfung beim Verlassen – leicht verzögert und nicht, wenn der Fokus auf Weiter/Senden geht:
  // sonst schiebt die erscheinende Meldung den Knopf unter dem Finger weg und der Tipp geht verloren.
  felder().forEach((f) => f.addEventListener('blur', (e) => {
    if (e.relatedTarget?.closest?.('[data-weiter], [data-zurueck], [data-senden]')) return;
    setTimeout(() => { if (f.value.trim() || f.getAttribute('aria-invalid') === 'true') pruefe(f, form); }, 220);
  }));

  // Einzugsmonate ab dem nächsten Monat
  const einzug = form.querySelector('[data-einzug]');
  if (einzug) {
    const h = new Date(); const o = ['<option value="">bitte wählen</option>', '<option value="so bald wie möglich">so bald wie möglich</option>'];
    for (let i = 1; i <= 12; i++) { const d = new Date(h.getFullYear(), h.getMonth() + i, 1); const t = `${MONATE[d.getMonth()]} ${d.getFullYear()}`; o.push(`<option value="${t}">${t}</option>`); }
    einzug.innerHTML = o.join('');
  }

  // Vorbelegung aus der Adresse (?box=XL&stockmass=165&nutzung=Dressur&wunsch=koppel&anliegen=pacht)
  const box = params.get('box');
  if (box && /^(L|XL)$/.test(box)) { const r = form.querySelector(`input[name=box][value="${box}"]`); if (r) r.checked = true; }
  const sm = params.get('stockmass'); if (sm && /^\d{2,3}$/.test(sm) && form.querySelector('[name=stockmass]')) form.querySelector('[name=stockmass]').value = sm;
  const nu = params.get('nutzung'); const nuSel = form.querySelector('select[name=nutzung]');
  if (nu && nuSel && [...nuSel.options].some((o) => o.value === nu)) nuSel.value = nu;
  if (params.get('wunsch') === 'koppel' && form.querySelector('[name=koppel]')) form.querySelector('[name=koppel]').checked = true;
  const anliegen = form.querySelector('[data-anliegen]');
  if (anliegen) {
    const a = params.get('anliegen'); if (a && [...anliegen.options].some((o) => o.value === a)) anliegen.value = a;
    const rueck = form.querySelector('[data-nur-rueckruf]');
    const zeigen = () => { if (rueck) rueck.hidden = !['rueckruf', 'box', 'pacht', 'feier'].includes(anliegen.value); };
    anliegen.addEventListener('change', zeigen); zeigen();
  }

  // Live-Boxenschild
  const schild = document.querySelector('[data-schild-vorschau]');
  if (schild) {
    const setze = (k, t) => { const el = schild.querySelector(`[data-schild-wert="${k}"]`); if (el) el.textContent = t; };
    const lesen = () => {
      const b = form.querySelector('input[name=box]:checked')?.value;
      setze('box', b === 'egal' ? 'Box nach Beratung' : `Box ${b || 'XL'}`);
      const p = form.querySelector('[name=pferd]').value.trim();
      setze('pferd', p || 'Ihr Pferd');
      setze('einzug', form.querySelector('[name=einzug]').value || 'nach Absprache');
      setze('koppel', form.querySelector('[name=koppel]').checked ? 'gewünscht' : 'nach Absprache');
      const n = form.querySelector('[name=nutzung]').value; const s = form.querySelector('[name=stockmass]').value;
      setze('nutzung', [n, s && `${s} cm`].filter(Boolean).join(', ') || '–');
    };
    form.querySelectorAll('[data-schild]').forEach((el) => el.addEventListener(el.type === 'text' || el.type === 'number' ? 'input' : 'change', () => {
      lesen(); schild.classList.remove('ist-neu'); void schild.offsetWidth; if (el.name === 'pferd') schild.classList.add('ist-neu');
    }));
    lesen();
  }

  // Schritte
  const schritte = [...form.querySelectorAll('[data-schritt]')];
  const anzeige = [...form.querySelectorAll('[data-schritt-anzeige] li')];
  let aktiv = 0;
  function zeige(i, fokus = true) {
    aktiv = i;
    schritte.forEach((s, j) => s.classList.toggle('ist-aktiv', j === i));
    anzeige.forEach((li, j) => { li.toggleAttribute('aria-current', j === i); if (j === i) li.setAttribute('aria-current', 'step'); li.classList.toggle('ist-erledigt', j < i); });
    if (fokus) { const l = schritte[i].querySelector('legend'); l.tabIndex = -1; l.focus({ preventScroll: true }); schritte[i].closest('section, form').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }
  }
  if (schritte.length) {
    zeige(0, false);
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-weiter]')) {
        const ok = [...schritte[aktiv].querySelectorAll('[name=stockmass]')].map((f) => pruefe(f, form)).every(Boolean);
        if (ok) zeige(aktiv + 1); else schritte[aktiv].querySelector('[aria-invalid=true]')?.focus();
      }
      if (e.target.closest('[data-zurueck]')) zeige(aktiv - 1);
    });
  }

  // Absenden
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ungueltig = felder().filter((f) => !pruefe(f, form));
    if (ungueltig.length) {
      const erstes = form.querySelector('[aria-invalid=true]') || ungueltig[0];
      const s = erstes.closest('[data-schritt]'); if (s) zeige(schritte.indexOf(s), false);
      erstes.focus();
      return;
    }
    const knopf = form.querySelector('[data-senden]');
    const text = knopf.textContent;
    knopf.disabled = true; knopf.textContent = 'Wird gesendet …';
    const daten = new FormData(form);
    const spam = daten.get('firma_web') || Date.now() - +daten.get('start') < 3000;
    let ok = true;
    if (!TESTMODUS && !spam) {
      try {
        const r = await fetch(form.action, { method: 'POST', body: daten, headers: { Accept: 'application/json' } });
        ok = r.ok;
      } catch { ok = false; }
    } else await new Promise((r) => setTimeout(r, 500));
    knopf.disabled = false; knopf.textContent = text;
    const danke = form.querySelector('[data-danke]'), fehlerbox = form.querySelector('[data-fehlerbox]');
    if (ok) {
      form.classList.add('ist-fertig');
      [...form.children].forEach((k) => { if (k !== danke && k !== fehlerbox && !k.matches('input[type=hidden], .honig')) k.hidden = true; });
      danke.hidden = false;
      danke.querySelector('[data-testmodus-hinweis]').hidden = !TESTMODUS;
      danke.focus();
    } else { fehlerbox.hidden = false; fehlerbox.focus?.(); }
  });
}

document.querySelectorAll('[data-formular]').forEach(initFormular);

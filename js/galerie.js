// Galerie-Großansicht als <dialog>: Esc, Pfeiltasten, Wischen, Fokus bleibt im Dialog (nativ modal)
const dlg = document.querySelector('[data-lightbox]');
const daten = JSON.parse(document.querySelector('[data-galerie-daten]')?.textContent || '[]');
if (dlg && daten.length) {
  const img = dlg.querySelector('[data-lightbox-bild]'), text = dlg.querySelector('[data-lightbox-text]'), zahl = dlg.querySelector('[data-lightbox-zahl]');
  let i = 0, ausloeser = null;
  const zeige = (n) => {
    i = (n + daten.length) % daten.length; const d = daten[i];
    img.src = `/reitverein-vorschau/assets/img/${d.s}-${d.w.at(-1)}.webp`;
    img.srcset = d.w.map((w) => `/reitverein-vorschau/assets/img/${d.s}-${w}.webp ${w}w`).join(", ");
    img.sizes = '96vw'; img.alt = d.a; text.textContent = d.t; zahl.textContent = `${i + 1} / ${daten.length}`;
  };
  document.querySelectorAll('.galerie__knopf').forEach((k) => k.addEventListener('click', () => { ausloeser = k; zeige(+k.dataset.index); dlg.showModal(); dlg.querySelector('[data-lightbox-zu]').focus(); }));
  dlg.querySelector('[data-lightbox-weiter]').addEventListener('click', () => zeige(i + 1));
  dlg.querySelector('[data-lightbox-zurueck]').addEventListener('click', () => zeige(i - 1));
  dlg.querySelector('[data-lightbox-zu]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => ausloeser?.focus());
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') zeige(i + 1); if (e.key === 'ArrowLeft') zeige(i - 1); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  let x0 = null;
  dlg.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) zeige(i + (dx < 0 ? 1 : -1)); x0 = null; });
}

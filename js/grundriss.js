// Maßstäblicher Grundriss einer Box mit Pferd von oben (für Node-Generator und Browser).
// Mindestfläche nach den BMEL-Leitlinien zur Beurteilung von Pferdehaltungen unter Tierschutzgesichtspunkten (2009):
// Boxenfläche mindestens (2 × Widerristhöhe)², kürzere Seite mindestens 1,5 × Widerristhöhe.

export const BOX_MASSE = { L: [3.5, 3.0], XL: [3.5, 4.5] };

export function passt(box, wh) {
  const [b, t] = BOX_MASSE[box];
  const soll = (2 * wh) ** 2;
  return { flaeche: b * t, soll, ok: b * t >= soll && Math.min(b, t) >= 1.5 * wh };
}

// SVG: 1 m = 40 Einheiten. Pferdelänge ca. 1,5 × Widerristhöhe (Illustration, nicht maßgeblich).
export function grundrissSvg(box, wh = 1.6, { titel = true } = {}) {
  const [b, t] = BOX_MASSE[box];
  const m = 40, pad = 34, W = b * m, H = t * m;
  const laenge = 1.5 * wh * m, breite = 0.42 * wh * m;
  const cx = pad + W / 2, cy = pad + H / 2;
  const p = passt(box, wh);
  // Mindestfläche über die volle Boxbreite: ragt sie über die Box hinaus, reicht die Fläche nicht
  const sollH = (p.soll / b) * m;
  // Draufsicht: Kruppe, Rumpf, Schulter, Hals, Kopf mit Ohren, Schweif (Länge 100, Breite 28 Einheiten)
  const pferd = `<g class="gr__pferd" transform="translate(${cx} ${cy}) rotate(-28) scale(${laenge / 100} ${breite / 28})"><path d="M-46.5 0C-46.5 -1.5 -46.2 -3.1 -45.5 -4.5C-44.8 -5.9 -44.1 -7.5 -42.5 -8.5C-40.9 -9.6 -38.4 -10.4 -36 -10.8C-33.6 -11.3 -30.7 -11.2 -28 -11.2C-25.3 -11.2 -23.2 -10.4 -20 -10.6C-16.8 -10.8 -12.7 -12.1 -9 -12.4C-5.3 -12.7 -1 -12.5 2 -12.2C5 -11.9 7 -11.5 9 -10.8C11 -10.1 12.3 -9.1 14 -8.2C15.7 -7.3 17.2 -6.2 19 -5.6C20.8 -5 23.3 -4.6 25 -4.4C26.8 -4.2 28.4 -4.2 29.5 -4.4C30.6 -4.6 31.1 -5.2 31.5 -5.4C31.9 -5.6 34.4 -7.2 34.6 -7.2C34.8 -7.2 34.1 -5 34.4 -4.8C34.7 -4.6 36.9 -4.8 38.5 -4.6C40.1 -4.4 42.3 -4.2 44 -3.9C45.8 -3.6 47.7 -3.4 49 -3C50.3 -2.6 51.2 -2.1 51.8 -1.6C52.4 -1.1 52.6 -0.5 52.6 0C52.6 0.5 52.4 1.1 51.8 1.6C51.2 2.1 50.3 2.6 49 3C47.7 3.4 45.8 3.6 44 3.9C42.3 4.2 40.1 4.4 38.5 4.6C36.9 4.8 34.7 4.6 34.4 4.8C34.1 5 34.8 7.2 34.6 7.2C34.4 7.2 31.9 5.6 31.5 5.4C31.1 5.2 30.6 4.6 29.5 4.4C28.4 4.2 26.8 4.2 25 4.4C23.3 4.6 20.8 5 19 5.6C17.2 6.2 15.7 7.3 14 8.2C12.3 9.1 11 10.1 9 10.8C7 11.5 5 11.9 2 12.2C-1 12.5 -5.3 12.7 -9 12.4C-12.7 12.1 -16.8 10.8 -20 10.6C-23.2 10.4 -25.3 11.2 -28 11.2C-30.7 11.2 -33.6 11.3 -36 10.8C-38.4 10.4 -40.9 9.6 -42.5 8.5C-44.1 7.5 -44.8 5.9 -45.5 4.5C-46.2 3.1 -46.5 1.5 -46.5 0Z"/><path class="gr__schweif" d="M-45.5 0c-4 .4-8 1.6-12.5 5" fill="none" stroke-width="3.2" stroke-linecap="round"/></g>`;
  return `<svg class="grundriss" viewBox="0 0 ${W + pad * 2} ${H + pad * 2 + 28}" role="img" aria-label="Grundriss ${box === 'L' ? 'Box L' : 'Box XL'}: ${String(b).replace('.', ',')} mal ${String(t).replace('.', ',')} Meter, ${String(p.flaeche.toFixed(2)).replace('.', ',')} Quadratmeter">
  ${titel ? '' : ''}<rect class="gr__box" x="${pad}" y="${pad}" width="${W}" height="${H}"/>
  <path class="gr__tuer" d="M${pad + W * 0.62} ${pad}h${W * 0.3}"/>
  <rect class="gr__soll" x="${pad}" y="${pad + H - sollH}" width="${W}" height="${sollH}"/>
  ${sollH > H ? `<rect class="gr__ueber" x="${pad}" y="${pad + H - sollH}" width="${W}" height="${Math.max(sollH - H, 3)}"/>` : ""}
  <text class="gr__soll-text" x="${pad}" y="${pad + H + 22}">mind. ${p.soll.toFixed(1).replace(".", ",")} m² nötig${p.flaeche < p.soll ? `<tspan x="${pad}" dy="18">${(p.soll - p.flaeche).toFixed(1).replace(".", ",")} m² fehlen</tspan>` : ""}</text>
  ${pferd}
  <g class="gr__mass"><path d="M${pad} ${pad - 14}h${W}M${pad} ${pad - 19}v10M${pad + W} ${pad - 19}v10"/><text x="${pad + W / 2}" y="${pad - 20}" text-anchor="middle">${String(b).replace('.', ',')} m</text>
  <path d="M${pad + W + 14} ${pad}v${H}M${pad + W + 9} ${pad}h10M${pad + W + 9} ${pad + H}h10"/><text x="${pad + W + 22}" y="${pad + H / 2}" transform="rotate(90 ${pad + W + 22} ${pad + H / 2})" text-anchor="middle">${String(t).replace('.', ',')} m</text></g>
</svg>`;
}

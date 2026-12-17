// 3D-Bühne: schematisches Modell der Anlage (Maße belegt, Lage schematisch), Licht nach echtem Sonnenstand über Bliesen.
// Modi: data-modus="rundgang" (Kamera folgt dem Scroll durch die Stationen) | "frei" (Ziehen zum Drehen, Knöpfe für Stationen).
// three.js wird erst geladen, wenn die Bühne ins Bild kommt. Ohne WebGL, mit ?quick oder bei Kontextverlust bleibt das Poster.
import { sonnenstand, jetzt } from './sonne.js';

const buehne = document.querySelector('[data-buehne]');
const params = new URLSearchParams(location.search);
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;
const POSTER = params.has('poster');

const KAMERA = {
  ueberblick: { pos: [38, 112, 150], ziel: [4, 0, -16], titel: 'Die Anlage', buchstabe: '' },
  stall: { pos: [84, 34, -8], ziel: [58, 0, -40] },
  gasse: { pos: [68, 38, 2], ziel: [55.2, 0, -38] },
  halle: { pos: [2, 46, 2], ziel: [30, 0, -42] },
  platz: { pos: [-8, 58, 42], ziel: [-20, 0, -36] },
  fahrplatz: { pos: [-138, 66, 28], ziel: [-80, 0, -26] },
  koppel: { pos: [92, 52, 112], ziel: [40, 0, 44] },
  traenke: { pos: [44, 26, 56], ziel: [10, 2, 12] },
};

function webglDa() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

if (buehne && !params.has('quick')) {
  if (POSTER) {
    document.documentElement.classList.add('poster-modus');
    Object.assign(buehne.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '9999', top: '0' });
    buehne.querySelectorAll('.buehne__schild, .buehne__hinweis, .buehne__linie').forEach((e) => (e.style.display = 'none'));
  }
  // Erst das Poster zeigen; three.js lädt, sobald die Bühne im Bild ist UND der Besucher scrollt/tippt
  // oder die Seite eine Weile ruhig war – so bleibt der erste Eindruck schnell und der Haupt-Button sofort bedienbar.
  let imBild = false, bereit = POSTER, gestartet = false;
  const los = () => { if (imBild && bereit && !gestartet) { gestartet = true; start(); } };
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); imBild = true; los(); } }, { rootMargin: '200px' });
  io.observe(buehne);
  const freigeben = () => { if (bereit) return; bereit = true; ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach((t) => removeEventListener(t, freigeben)); los(); };
  ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach((t) => addEventListener(t, freigeben, { passive: true, once: true }));
  // Auf dem Handy liegt die Bühne unter dem Hero: dort reicht der erste Scroll als Startsignal.
  if (innerWidth >= 1024) addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(freigeben, { timeout: 1500 }), 2500), { once: true });
}

async function start() {
  if (!webglDa()) return; // erst jetzt prüfen: ein WebGL-Testkontext kostet beim Seitenaufbau spürbar Rechenzeit
  const THREE = await import('three');
  const leinwand = buehne.querySelector('[data-leinwand]');
  const modus = buehne.dataset.modus;
  const gross = innerWidth >= 1024;
  let laeuft = false, sichtbar = true, zuletzt = 0;

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default', preserveDrawingBuffer: POSTER });
  renderer.setPixelRatio(Math.min(devicePixelRatio, gross ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = gross;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  leinwand.appendChild(renderer.domElement);

  const szene = new THREE.Scene();
  const himmel = new THREE.Color('#cddbe0');
  szene.background = himmel;
  szene.fog = new THREE.Fog(himmel, 220, 520);
  const kamera = new THREE.PerspectiveCamera(36, 1, 0.5, 1200);

  // ---------- Materialien ----------
  const M = (farbe, extra = {}) => new THREE.MeshLambertMaterial({ color: farbe, ...extra });
  const mat = {
    wiese: M('#7f9a5a'), wieseHell: M('#93ad69'), koppel: M('#88a45f'), sand: M('#dcc0a8'), kies: M('#cdc5b4'),
    holzHell: M('#c9a27a'), holz: M('#8e6a52'), laerche: M('#6b4633'), sockel: M('#e5e1d6'), dach: M('#3e4b46'), dachRot: M('#8a4a33'),
    zaun: M('#f2efe6'), tanne: M('#2f5a3a'), tanneDunkel: M('#244a2f'), stamm: M('#5a4030'),
    fenster: M('#7d8f8f', { emissive: new THREE.Color('#ffcf80'), emissiveIntensity: 0 }),
    stroh: M('#d8c28c'), ihreBox: M('#ecd08a', { emissive: new THREE.Color('#d8a15a'), emissiveIntensity: 0.25 }), gitter: M('#2f3633', { transparent: true, opacity: 0.55 }),
    dachStall: M('#3e4b46', { transparent: true, opacity: 1 }), dachHalle: M('#3e4b46', { transparent: true, opacity: 1 }),
    // Figuren wie im Architekturmodell: einheitlich in hellem und dunklem Holz statt bunter Fellfarben
    braun: M('#9c7656'), rappe: M('#7a5a42'), schimmel: M('#c9a988'), fuchs: M('#b08a66'), gelb: M('#d8a15a'), schwarz: M('#5a4434'), reiter: M('#5a4434'),
  };

  const box = (w, h, d, m, x, y, z, schatten = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z); mesh.castShadow = schatten; mesh.receiveShadow = true; szene.add(mesh); return mesh;
  };
  const flaeche = (w, d, m, x, z, y = 0.02) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y, z); mesh.receiveShadow = true; szene.add(mesh); return mesh;
  };
  // Vier Wände (innen offen, damit man bei ausgeblendetem Dach hineinsieht)
  const waende = (cx, cz, w, d, h, m, t = 0.3) => {
    box(w, h, t, m, cx, h / 2, cz - d / 2); box(w, h, t, m, cx, h / 2, cz + d / 2);
    box(t, h, d, m, cx - w / 2, h / 2, cz); box(t, h, d, m, cx + w / 2, h / 2, cz);
  };
  // Satteldach entlang z
  const dach = (w, d, hoehe, m, x, y, z) => {
    const form = new THREE.Shape(); form.moveTo(-w / 2 - 0.6, 0); form.lineTo(0, hoehe); form.lineTo(w / 2 + 0.6, 0); form.lineTo(-w / 2 - 0.6, 0);
    const g = new THREE.ExtrudeGeometry(form, { depth: d + 1.2, bevelEnabled: false });
    g.translate(0, 0, -(d + 1.2) / 2);
    const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; szene.add(mesh); return mesh;
  };

  // ---------- Gelände ----------
  flaeche(700, 600, mat.wiese, -20, 0, 0);
  flaeche(12, 210, mat.kies, -45, -10, 0.03); // Hauptweg
  flaeche(110, 8, mat.kies, 5, 2, 0.03); // Querweg
  flaeche(26, 20, mat.kies, -28, 24, 0.03); // Parkplatz

  // Außenplatz 40 × 80 (Sand) mit weißer Umrandung
  flaeche(40, 80, mat.sand, -20, -36, 0.05);
  // Fahrplatz 40 × 100 (Wiese)
  flaeche(40, 100, mat.wieseHell, -80, -26, 0.04);

  // Zaunpfosten (instanziert)
  const pfosten = [];
  const rechteckPfosten = (cx, cz, w, d, abstand) => {
    for (let x = -w / 2; x <= w / 2 + 0.01; x += abstand) { pfosten.push([cx + x, cz - d / 2]); pfosten.push([cx + x, cz + d / 2]); }
    for (let z = -d / 2 + abstand; z < d / 2 - 0.01; z += abstand) { pfosten.push([cx - w / 2, cz + z]); pfosten.push([cx + w / 2, cz + z]); }
  };
  rechteckPfosten(-20, -36, 41, 81, 4);
  // Fahrplatz 40 × 100: weiße Begrenzung, damit das Maß lesbar wird
  [[40, 0.5, -80, -76], [40, 0.5, -80, 24], [0.5, 100, -100, -26], [0.5, 100, -60, -26]].forEach(([w, d, x, z]) => flaeche(w, d, mat.zaun, x, z, 0.07));
  rechteckPfosten(-80, -26, 41, 101, 10);
  const koppeln = [[18, 46, 24, 40], [44, 46, 24, 40], [70, 46, 24, 40]];
  koppeln.forEach(([x, z, w, d]) => { flaeche(w, d, mat.koppel, x, z, 0.035); rechteckPfosten(x, z, w, d, 4); });
  const pf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 1.3, 0.18), mat.zaun, pfosten.length);
  const dummy = new THREE.Object3D();
  pfosten.forEach(([x, z], i) => { dummy.position.set(x, 0.65, z); dummy.updateMatrix(); pf.setMatrixAt(i, dummy.matrix); });
  pf.castShadow = true; szene.add(pf);
  // Zaunlatten Außenplatz und Koppeln
  const latte = (x1, z1, x2, z2, y) => { const l = Math.hypot(x2 - x1, z2 - z1); const m = box(l, 0.12, 0.08, mat.zaun, (x1 + x2) / 2, y, (z1 + z2) / 2, false); m.rotation.y = -Math.atan2(z2 - z1, x2 - x1); };
  const rechteckLatten = (cx, cz, w, d, ys) => ys.forEach((y) => { latte(cx - w / 2, cz - d / 2, cx + w / 2, cz - d / 2, y); latte(cx - w / 2, cz + d / 2, cx + w / 2, cz + d / 2, y); latte(cx - w / 2, cz - d / 2, cx - w / 2, cz + d / 2, y); latte(cx + w / 2, cz - d / 2, cx + w / 2, cz + d / 2, y); });
  rechteckLatten(-20, -36, 41, 81, [0.55, 1.1]);
  koppeln.forEach(([x, z, w, d]) => rechteckLatten(x, z, w, d, [0.7, 1.15]));

  // ---------- Reithalle 20 × 40 ----------
  waende(30, -40, 20, 40, 1.2, mat.sockel, 0.4);
  [[30, -60, 20, 0.3], [30, -20, 20, 0.3], [20, -40, 0.3, 40], [40, -40, 0.3, 40]].forEach(([x, z, w, d]) => box(w, 5.4, d, mat.holzHell, x, 3.9, z));
  flaeche(19.4, 39.4, mat.sand, 30, -40, 0.05);
  const lichtband = [box(0.2, 0.9, 38, mat.fenster, 19.95, 5.9, -40, false), box(0.2, 0.9, 38, mat.fenster, 40.05, 5.9, -40, false)];
  const dachHalle = dach(20, 40, 4.2, mat.dachHalle, 30, 6.6, -40);
  box(6, 4.2, 0.2, mat.holz, 30, 2.1, -19.75); // Schiebetor

  // ---------- Stall (Pensionsboxen): links Box L (3,0 m tief), Gasse, rechts Box XL (4,5 m tief), je 3,5 m breit ----------
  const SX = 56, SZ = -40, SW = 11.4, SD = 35.6;
  const xW = SX - SW / 2, xO = SX + SW / 2; // West- und Ostwand
  const xL = xW + 3.0, xXL = xO - 4.5; // Boxfronten zur Gasse
  waende(SX, SZ, SW, SD, 3.2, mat.holz, 0.25);
  flaeche(xL - xW, SD, mat.stroh, (xW + xL) / 2, SZ, 0.06);
  flaeche(xO - xXL, SD, mat.stroh, (xXL + xO) / 2, SZ, 0.06);
  flaeche(xXL - xL, SD, mat.kies, (xL + xXL) / 2, SZ, 0.06);
  for (let k = 0; k <= 10; k++) {
    const z = SZ - SD / 2 + k * 3.56;
    box(3.0, 1.3, 0.1, mat.laerche, (xW + xL) / 2, 0.65, z, false); box(3.0, 0.9, 0.04, mat.gitter, (xW + xL) / 2, 1.75, z, false);
    box(4.5, 1.3, 0.1, mat.laerche, (xXL + xO) / 2, 0.65, z, false); box(4.5, 0.9, 0.04, mat.gitter, (xXL + xO) / 2, 1.75, z, false);
  }
  [xL, xXL].forEach((x) => { box(0.1, 1.3, SD, mat.laerche, x, 0.65, SZ, false); box(0.04, 0.9, SD, mat.gitter, x, 1.75, SZ, false); });
  // „Ihre Box“: eine XL-Box mit hellem Stroh hervorgehoben
  flaeche(4.3, 3.4, mat.ihreBox, (xXL + xO) / 2, SZ + 1.78, 0.08);
  const dachStall = dach(SW, SD, 2.6, mat.dachStall, SX, 3.2, SZ);
  for (let i = 0; i < 8; i++) { box(0.2, 0.7, 1.6, mat.fenster, xO + 0.05, 2.5, SZ - 15 + i * 4.3, false); box(0.2, 0.7, 1.6, mat.fenster, xW - 0.05, 2.5, SZ - 15 + i * 4.3, false); }

  // ---------- Vereinsheim „Zur Tränke“ ----------
  box(18, 2.8, 11, mat.sockel, 9, 1.4, 12);
  box(18, 3.4, 11, mat.laerche, 9, 4.5, 12);
  dach(11, 18, 1.6, mat.dachRot, 9, 6.2, 12).rotation.y = Math.PI / 2;
  const heimFenster = [];
  for (let i = 0; i < 4; i++) heimFenster.push(box(2.4, 1.8, 0.2, mat.fenster, 1.5 + i * 5, 1.5, 17.6, false));
  for (let i = 0; i < 3; i++) heimFenster.push(box(1.6, 0.9, 0.2, mat.fenster, 3.5 + i * 5.5, 5, 17.6, false));
  box(14, 0.3, 5, mat.holz, 7, 0.4, 20.5); // Terrasse
  for (let i = 0; i < 3; i++) { box(1.3, 0.08, 1.3, mat.holzHell, 2 + i * 4.5, 1.3, 20.6); box(0.12, 0.8, 0.12, mat.holzHell, 2 + i * 4.5, 0.9, 20.6); }

  // ---------- Bäume ----------
  let saat = 7; const zufall = () => ((saat = (saat * 16807) % 2147483647) / 2147483647);
  const baeume = [];
  for (let i = 0; i < 140; i++) {
    const w = zufall() * Math.PI * 2, r = 150 + zufall() * 120;
    baeume.push([Math.cos(w) * r * 1.15 - 15, Math.sin(w) * r * 0.85 - 10, 7 + zufall() * 9]);
  }
  [[-40, -95], [-30, -98], [5, -88], [80, -70], [92, -30], [96, 10], [102, 60], [-110, 48], [-118, -86], [-58, 40]].forEach(([x, z]) => baeume.push([x, z, 9 + zufall() * 5]));
  const kegel = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), mat.tanne, baeume.length);
  baeume.forEach(([x, z, h], i) => { dummy.position.set(x, h / 2 + 1.2, z); dummy.scale.set(h * 0.3, h, h * 0.3); dummy.rotation.set(0, i, 0); dummy.updateMatrix(); kegel.setMatrixAt(i, dummy.matrix); });
  kegel.castShadow = true; szene.add(kegel);

  // ---------- Pferde (einfach, aus Quadern) ----------
  function pferd(m, x, z, dreh = 0, mitReiter = false) {
    const g = new THREE.Group();
    const teil = (w, h, d, px, py, pz, mm = m) => { const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm); t.position.set(px, py, pz); t.castShadow = true; g.add(t); return t; };
    teil(1.7, 0.75, 0.6, 0, 1.25, 0);
    const hals = teil(0.4, 0.95, 0.4, 0.85, 1.75, 0); hals.rotation.z = -0.5;
    teil(0.65, 0.32, 0.32, 1.25, 2.15, 0);
    [[-0.65, -0.2], [-0.65, 0.2], [0.65, -0.2], [0.65, 0.2]].forEach(([lx, lz]) => teil(0.16, 0.9, 0.16, lx, 0.45, lz));
    teil(0.12, 0.7, 0.12, -0.92, 1.1, 0).rotation.z = 0.4;
    if (mitReiter) { teil(0.45, 0.8, 0.4, -0.05, 2.0, 0, mat.reiter); teil(0.25, 0.25, 0.25, -0.05, 2.55, 0, mat.reiter); }
    g.position.set(x, 0, z); g.rotation.y = dreh; szene.add(g); return g;
  }
  // keine Figuren direkt vor dem Vereinsheim (Nahbereich der Kamera an Station B)
  pferd(mat.fuchs, 46, 38, -0.4); pferd(mat.rappe, 70, 52, 1.2); pferd(mat.braun, 74, 40, 3.0);
  pferd(mat.schimmel, -24, -44, 1.57, true); pferd(mat.braun, -12, -20, -1.2, true);
  // Pferde in den Boxen (Box L links, Box XL rechts) und in der Halle
  [[-55.6, 'L', mat.braun], [-48.5, 'L', mat.schimmel], [-34.3, 'L', mat.rappe], [-27.2, 'L', mat.fuchs], [-52, 'XL', mat.fuchs], [-44.9, 'XL', mat.rappe], [-30.7, 'XL', mat.braun]].forEach(([z, art, m], i) => pferd(m, art === 'L' ? xW + 1.5 : xO - 2.2, z, art === 'L' ? (i % 2 ? 0.25 : -0.25) : Math.PI / 2 + 0.3));
  pferd(mat.braun, 26, -50, 0.3, true); pferd(mat.schimmel, 34, -30, Math.PI + 0.4, true);
  // Einspänner mit gelben Rädern auf dem Fahrplatz
  pferd(mat.rappe, -78, -40, Math.PI / 2);
  [-0.9, 0.9].forEach((dz) => { const rad = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 6, 18), mat.gelb); rad.position.set(-78 + dz, 0.65, -36.6); rad.rotation.y = Math.PI / 2; rad.castShadow = true; szene.add(rad); });
  box(1.4, 0.5, 1.6, mat.schwarz, -78, 1.05, -36.8);
  box(0.5, 0.8, 0.45, mat.reiter, -78, 1.7, -37.2);

  // ---------- Licht nach Sonnenstand ----------
  const sonne = new THREE.DirectionalLight('#fff4e0', 2);
  sonne.castShadow = gross;
  sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 600 });
  sonne.shadow.bias = -0.0004;
  sonne.target.position.set(-10, 0, -15);
  szene.add(sonne, sonne.target);
  const hemi = new THREE.HemisphereLight('#d6e4ee', '#5d6e45', 1.1);
  szene.add(hemi);

  const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t)));
  function licht() {
    const t = params.has('zeit') || POSTER ? jetzt() : new Date();
    const { azimut, hoehe } = sonnenstand(t);
    const h = hoehe * 180 / Math.PI;
    const dir = new THREE.Vector3(-Math.sin(azimut) * Math.cos(Math.max(hoehe, 0.12)), Math.sin(Math.max(hoehe, 0.12)), Math.cos(azimut) * Math.cos(Math.max(hoehe, 0.12)));
    sonne.position.copy(sonne.target.position).addScaledVector(dir, 300);
    let bg, sCol, sInt, hInt, glut;
    if (h > 12) { bg = mix('#e6c7a0', '#cddbe0', (h - 12) / 18); sCol = mix('#ffd29a', '#fff4e0', (h - 12) / 18); sInt = 2.1; hInt = 1.1; glut = 0; }
    else if (h > 0) { bg = mix('#e7b48c', '#e6c7a0', h / 12); sCol = mix('#ff9f5a', '#ffd29a', h / 12); sInt = 1.2 + h / 12 * 0.9; hInt = 0.75 + h / 12 * 0.35; glut = 0.15; }
    else if (h > -7) { const k = (h + 7) / 7; bg = mix('#2c3a52', '#e7b48c', k); sCol = mix('#6f86b8', '#ff9f5a', k); sInt = 0.25 + k; hInt = 0.35 + k * 0.4; glut = 1 - k * 0.8; }
    else { bg = new THREE.Color('#1b2638'); sCol = new THREE.Color('#7d93c7'); sInt = 0.35; hInt = 0.32; glut = 1; }
    if (h <= 0) sonne.position.set(-120, 160, 90); // Mondlicht von Südost
    sonne.color.copy(sCol); sonne.intensity = sInt; hemi.intensity = hInt;
    hemi.color.copy(mix('#d6e4ee', '#5a6f9a', glut));
    szene.background.copy(bg); szene.fog.color.copy(bg);
    mat.fenster.emissiveIntensity = glut * 1.4;
    buehne.dataset.licht = h > 12 ? 'tag' : h > 0 ? 'gold' : h > -7 ? 'daemmerung' : 'nacht';
    weiter();
  }

  // ---------- Kamera ----------
  const pos = new THREE.Vector3(...KAMERA.ueberblick.pos), ziel = new THREE.Vector3(...KAMERA.ueberblick.ziel);
  const sollPos = pos.clone(), sollZiel = ziel.clone();
  let drehung = 0, neigung = 0; // freie Drehung (Modus frei)
  function groesse() {
    const r = leinwand.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    kamera.aspect = r.width / Math.max(1, r.height);
    kamera.fov = kamera.aspect < 1 ? 52 : 36;
    kamera.updateProjectionMatrix();
    weiter();
  }
  new ResizeObserver(groesse).observe(leinwand);

  const schildB = buehne.querySelector('[data-buehne-buchstabe]'), schildT = buehne.querySelector('[data-buehne-titel]');
  const fortschritt = buehne.querySelector('[data-buehne-fortschritt]');
  const stationen = [...document.querySelectorAll('[data-station][data-kamera]')];
  const keys = [{ ...KAMERA.ueberblick, name: 'ueberblick' }, ...stationen.map((s) => ({ ...KAMERA[s.dataset.kamera], name: s.dataset.kamera, titel: s.querySelector('h3').textContent.replace(/^Station \w: /, ''), buchstabe: s.querySelector('.station__marke span')?.textContent }))];
  const glatt = (x) => x * x * (3 - 2 * x);
  const dachZiel = { stall: 1, halle: 1 };
  function daecherFuer(name) { dachZiel.stall = name === 'stall' || name === 'gasse' ? 0 : 1; dachZiel.halle = name === 'halle' ? 0 : 1; }
  function daecherSchritt(k) {
    let fertig = true;
    [[mat.dachStall, dachStall, dachZiel.stall], [mat.dachHalle, dachHalle, dachZiel.halle]].forEach(([m, mesh, z]) => {
      m.opacity += (z - m.opacity) * (reduziert ? 1 : k);
      if (Math.abs(z - m.opacity) < 0.01) m.opacity = z; else fertig = false;
      mesh.visible = m.opacity > 0.02; mesh.castShadow = m.opacity > 0.5; m.depthWrite = m.opacity > 0.98;
    });
    return fertig;
  }

  function scrollZiel() {
    const vh = innerHeight;
    let p = 0;
    for (const s of stationen) { const r = s.getBoundingClientRect(); p += Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.55))); }
    const i = Math.min(keys.length - 2, Math.floor(p)), f = glatt(Math.min(1, p - i));
    const a = keys[i], b = keys[i + 1];
    sollPos.set(...a.pos).lerp(new THREE.Vector3(...b.pos), f);
    sollZiel.set(...a.ziel).lerp(new THREE.Vector3(...b.ziel), f);
    const aktiv = keys[Math.round(p)];
    daecherFuer(aktiv.name);
    if (schildT.textContent !== aktiv.titel) { schildT.textContent = aktiv.titel; schildB.textContent = aktiv.buchstabe; }
    if (fortschritt) fortschritt.style.transform = `scaleX(${p / stationen.length})`;
    if (reduziert) { pos.copy(sollPos); ziel.copy(sollZiel); }
    weiter();
  }

  function zeigeKey(name) {
    const k = KAMERA[name]; if (!k) return;
    sollPos.set(...k.pos); sollZiel.set(...k.ziel); drehung = 0; neigung = 0; daecherFuer(name);
    if (reduziert) { pos.copy(sollPos); ziel.copy(sollZiel); }
    const st = document.querySelector(`[data-zeige="${name}"]`);
    if (schildT && st) { schildT.textContent = name === 'ueberblick' ? 'Die ganze Anlage' : st.textContent.split('·')[1].trim(); schildB.textContent = name === 'ueberblick' ? '' : st.textContent.split('·')[0].trim(); }
    document.querySelectorAll('[data-zeige]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zeige === name)));
    weiter();
  }

  if (modus === 'rundgang') { addEventListener('scroll', scrollZiel, { passive: true }); scrollZiel(); }
  else {
    document.querySelectorAll('[data-zeige]').forEach((b) => b.addEventListener('click', () => zeigeKey(b.dataset.zeige)));
    let ziehen = null;
    buehne.addEventListener('pointerdown', (e) => { ziehen = { x: e.clientX, y: e.clientY, d: drehung, n: neigung }; buehne.setPointerCapture(e.pointerId); });
    buehne.addEventListener('pointermove', (e) => { if (!ziehen) return; drehung = ziehen.d - (e.clientX - ziehen.x) * 0.006; neigung = Math.max(-0.35, Math.min(0.5, ziehen.n + (e.clientY - ziehen.y) * 0.003)); weiter(); });
    addEventListener('pointerup', () => { ziehen = null; });
    addEventListener('pointercancel', () => { ziehen = null; });
  }

  // ---------- Schleife: nur solange sich etwas bewegt, nur sichtbar ----------
  zuletzt = performance.now();
  const blick = new THREE.Vector3();
  function bild(t) {
    const dt = Math.min(0.05, (t - zuletzt) / 1000); zuletzt = t;
    const k = 1 - Math.exp(-dt * 3.2);
    pos.lerp(sollPos, k); ziel.lerp(sollZiel, k);
    // freie Drehung um das Ziel
    const off = pos.clone().sub(ziel);
    const r = off.length(), az = Math.atan2(off.x, off.z) + drehung, el = Math.min(1.45, Math.max(0.05, Math.asin(off.y / r) + neigung));
    blick.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(r).add(ziel);
    kamera.position.copy(blick); kamera.lookAt(ziel);
    renderer.render(szene, kamera);
    const dFertig = daecherSchritt(k * 1.4);
    const ruhig = dFertig && pos.distanceTo(sollPos) < 0.02 && ziel.distanceTo(sollZiel) < 0.02;
    if (!ruhig && sichtbar && !document.hidden) requestAnimationFrame(bild); else laeuft = false;
  }
  function weiter() { if (!laeuft && sichtbar && !document.hidden) { laeuft = true; zuletzt = performance.now(); requestAnimationFrame(bild); } }
  new IntersectionObserver((es) => { sichtbar = es[0].isIntersecting; weiter(); }).observe(buehne);
  document.addEventListener('visibilitychange', weiter);
  renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); buehne.classList.remove('ist-bereit'); laeuft = true; });

  groesse();
  licht();
  setInterval(licht, 60000);
  if (modus !== 'rundgang') zeigeKey('ueberblick');
  requestAnimationFrame(() => { renderer.render(szene, kamera); buehne.classList.add('ist-bereit'); });
  window.__buehne = { info: renderer.info, renderer, bereit: true, licht: () => buehne.dataset.licht };
}

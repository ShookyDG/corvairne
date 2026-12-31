// Fabrique une île différente pour chaque graine : fiefs, royaumes, terrains et frontières.
export const L = 1000, H = 700;
import { TERRE } from './terre.js';
export const CARTES = {
  corvaine: { n: 'Île de Corvaine', d: 'Une île nouvelle à chaque partie, sans piège. Idéale pour apprendre.', lieu: 'Corvaine' },
  terre: { n: 'Le monde', d: 'La Terre et ses six continents, reliés par des routes maritimes.', lieu: 'le monde' },
  archipel: { n: 'Archipel des Tempêtes', d: 'Six îles reliées par la mer. À chaque tour de table, des tempêtes ferment 4 routes.', lieu: 'l\'Archipel' },
  braise: { n: 'Terres de Braise', d: 'Un volcan menace 3 fiefs. Au tour de table suivant, ils perdent la moitié de leurs soldats.', lieu: 'les Terres de Braise' },
  rivages: { n: 'Les Deux Rivages', d: 'Deux continents, des neiges du nord aux sables du sud. Les 6 ports sont tous reliés entre eux.', lieu: 'les Deux Rivages', mode: 'trone' },
  rive: { n: 'Vieille-Rive', d: 'Une ville en ruine coupée en trois par un fleuve. À chaque tour de table, la crue noie 2 des 6 ponts.', lieu: 'Vieille-Rive', mode: 'nuit' },
};
const ROYAUMES = ['Haute-Brume', 'Val-Cendré', 'Marche d\'Orme', 'Sablonne', 'Corne-Grise', 'Terre-Lys'];
const NOMS = ['Aubrac-le-Vieux', 'Tournefeuille', 'Mornecombe', 'Pierrelune', 'Hautbois', 'Clairgué', 'Rochebrune', 'Valmorte', 'Ormelande', 'Fontargent', 'Brisevent', 'Corbival', 'Sombreval', 'Montfauve', 'Lisorée', 'Grisemare', 'Châtelune', 'Épinelle', 'Ravenoir', 'Belleherse', 'Noirétang', 'Vaucendre', 'Merlebois', 'Trois-Fours', 'Saulnaie', 'Dragelonne', 'Roncevigne', 'Falquemont', 'Sableuse', 'Vertheaume', 'Hurlegarde', 'Pont-Mireille', 'Clochefer', 'Ardenois', 'Malpertuis', 'Rivesainte', 'Tertrenoir', 'Orgeval', 'Gardelune', 'Bourg-Alise', 'Cendrelac', 'Haltefaux'];
const ILES = ['Île aux Corbeaux', 'Grand-Varech', 'Les Cornes', 'Îlot-Lune', 'Sel-Noir', 'Port-Brume'], FOYERS = ['Cendrefosse', 'Val-Ardent', 'Fumerolles', 'Roche-Rouge', 'Suie-Haute', 'Bas-Soufre'];
const N = NOMS.length;

export function hasard(a) {
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function melanger(t, r = Math.random) { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Cellule de Voronoï du site i : on part du rectangle et on coupe par chaque médiatrice.
function cellule(sites, i) {
  const [px, py] = sites[i];
  let poly = [[0, 0, -1], [L, 0, -1], [L, H, -1], [0, H, -1]]; // le 3e nombre est le voisin derrière l'arête qui commence ici
  for (let j = 0; j < sites.length; j++) {
    if (j === i) continue;
    const [qx, qy] = sites[j], nx = qx - px, ny = qy - py, c = (qx * qx + qy * qy - px * px - py * py) / 2;
    const d = poly.map(p => p[0] * nx + p[1] * ny - c);
    if (d.every(v => v <= 0)) continue;
    const s = [];
    poly.forEach((p, a) => {
      const b = (a + 1) % poly.length, q = poly[b], coupe = () => { const t = d[a] / (d[a] - d[b]); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
      if (d[a] <= 0) { s.push(p); if (d[b] > 0) s.push([...coupe(), j]); } else if (d[b] <= 0) s.push([...coupe(), p[2]]);
    });
    poly = s;
  }
  return poly;
}
function centre(poly) {
  let a = 0, x = 0, y = 0;
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], k = p[0] * q[1] - q[0] * p[1]; a += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; });
  return [x / (3 * a), y / (3 * a)];
}
// Rend une arête irrégulière, comme tracée à la plume.
function plume(a, b, r) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 13)), nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1), s = [a];
  for (let i = 1; i < n; i++) { const t = i / n, k = (r() - .5) * 11; s.push([a[0] + (b[0] - a[0]) * t + nx * k, a[1] + (b[1] - a[1]) * t + ny * k]); }
  return [...s, b];
}
const f1 = v => Math.round(v * 10) / 10, trace = pts => pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
export function distances(voisins, de) {
  const d = voisins.map(() => Infinity), file = [de]; d[de] = 0;
  for (const i of file) for (const j of voisins[i]) if (d[j] === Infinity) { d[j] = d[i] + 1; file.push(j); }
  return d;
}

// Six îles de sept fiefs, posées sur une grille de trois sur deux, puis la mer tout autour.
function semerIles(r) {
  const terre = [], mer = [];
  for (let k = 0; k < 6; k++) {
    const cx = 172 + k % 3 * 328 + (r() - .5) * 24, cy = 180 + Math.floor(k / 3) * 340 + (r() - .5) * 24, l = [];
    for (let e = 0, min = 74; l.length < 7; e++) { if (e > 200) { e = 0; min *= .93; } const a = r() * Math.PI * 2, d = Math.sqrt(r()), p = [cx + Math.cos(a) * d * 106, cy + Math.sin(a) * d * 102]; if (l.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > min)) l.push(p); }
    terre.push(...l);
  }
  for (let y = 0; y <= H; y += 46) for (let x = 0; x <= L; x += 46) { const p = [x + (r() - .5) * 22, y + (r() - .5) * 22]; if (terre.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 66)) mer.push(p); }
  return [terre, mer];
}
// Cartes dessinées d'avance : chaque terre a son contour et un nombre de fiefs, l'eau remplit le reste.
const PLANS = {
  rivages: {
    terres: [
      { n: 28, c: [[130, 62], [290, 38], [405, 85], [385, 165], [318, 215], [400, 268], [440, 350], [405, 425], [335, 470], [415, 535], [405, 640], [265, 668], [125, 645], [62, 545], [112, 445], [62, 335], [102, 235], [55, 145]] },
      { n: 14, c: [[650, 140], [775, 82], [900, 125], [950, 255], [902, 350], [948, 460], [890, 590], [765, 638], [645, 580], [605, 455], [662, 350], [595, 245]] },
    ],
    royaumes: ['Givreterre', 'Hautes-Landes', 'Val-Chêne', 'Côte-Vermeille', 'Terres d\'Ambre', 'Golfe d\'Airain'], climat: ['neige', '', '', 'sable', '', 'sable'], axes: [1, 1], ports: [4, 2],
  },
  rive: {
    terres: [
      { n: 14, c: [[60, 60], [240, 35], [465, 40], [478, 90], [462, 190], [520, 345], [400, 352], [270, 412], [130, 408], [30, 440], [30, 240]] },
      { n: 14, c: [[465, 40], [740, 32], [950, 75], [968, 260], [968, 434], [870, 402], [735, 415], [640, 362], [520, 345], [462, 190], [478, 90]] },
      { n: 14, c: [[30, 440], [130, 408], [270, 412], [400, 352], [520, 345], [640, 362], [735, 415], [870, 402], [968, 434], [945, 640], [700, 668], [400, 655], [180, 665], [50, 620]] },
    ],
    fleuve: [[[455, -20], [478, 90], [462, 190], [520, 345]], [[520, 345], [400, 352], [270, 412], [130, 408], [-20, 455]], [[520, 345], [640, 362], [735, 415], [870, 402], [1020, 450]]],
    royaumes: ['Bois-Pendu', 'Quartier-Haut', 'Hauts-Fourneaux', 'La Citadelle', 'Champs-Muets', 'Port-Noyé'], climat: ['', 'ruine', '', 'ruine', '', 'ruine'], axes: [1, 1, 0], ponts: [[0, 1], [0, 2], [1, 2]],
  },
};
const dedans = (p, c) => { let o = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i][1] > p[1]) !== (c[j][1] > p[1]) && p[0] < (c[j][0] - c[i][0]) * (p[1] - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]) o = !o; return o; };
const jalons = P => (P.fleuve ?? []).flatMap(l => l.slice(1).flatMap((b, i) => { const a = l[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }));
function semerPlan(P, r) {
  const terre = [], eau = jalons(P), mer = eau.map(p => [p[0] + (r() - .5) * 5, p[1] + (r() - .5) * 5]);
  for (const { n, c } of P.terres) { const l = []; for (let e = 0, min = 88; l.length < n; e++) { if (e > 500) { e = 0; min *= .95; } const p = [46 + r() * (L - 92), 46 + r() * (H - 92)]; if (dedans(p, c) && l.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > min) && eau.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 40)) l.push(p); } terre.push(...l); }
  for (let y = 0; y <= H; y += 38) for (let x = 0; x <= L; x += 38) { const p = [x + (r() - .5) * 16, y + (r() - .5) * 16]; if (!P.terres.some(t => dedans(p, t.c)) && terre.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 36)) mer.push(p); }
  for (let x = 0; x <= L; x += 40) mer.push([x, 3], [x, H - 3]); for (let y = 40; y < H; y += 40) mer.push([3, y], [L - 3, y]);
  return [terre, mer];
}
const terreDe = (P, i) => { let k = 0; while (i >= P.terres[k].n) i -= P.terres[k++].n; return k; };
// Royaumes en bandes de sept fiefs, puis ports ou ponts.
function amenager(P, fiefs, voisins) {
  if (voisins.some((l, i) => l.some(j => terreDe(P, i) !== terreDe(P, j)))) return null; const roy = [], routes = [], ponts = [], D = (i, j) => Math.hypot(fiefs[i].x - fiefs[j].x, fiefs[i].y - fiefs[j].y); let deb = 0, r = 0;
  P.terres.forEach(({ n }, k) => { const l = Array.from({ length: n }, (_, i) => deb + i).sort((a, b) => P.axes[k] ? fiefs[a].y - fiefs[b].y : fiefs[a].x - fiefs[b].x); l.forEach((i, m) => roy[i] = r + Math.floor(m / 7)); deb += n; r += n / 7; });
  for (let k = 0; k < 6; k++) { const l = roy.flatMap((v, i) => v === k ? [i] : []), s = [l[0]]; for (const i of s) for (const j of voisins[i]) if (roy[j] === k && !s.includes(j)) s.push(j); if (s.length < 7) return null; }
  const ports = [];
  if (P.ports) { // un port par royaume, sur la côte qui regarde l'autre continent
    for (let k = 0; k < 6; k++) { const o = k < 4 ? -1 : 1, l = roy.flatMap((v, i) => v === k ? [i] : []); ports.push(l.sort((a, b) => o * (fiefs[a].x - fiefs[b].x))[0]); }
    for (const a of ports) for (const b of ports) if (a < b && !voisins[a].includes(b)) { if (Math.abs(fiefs[a].x - fiefs[b].x) > 590) return null; routes.push([a, b]); }
  }
  for (const [a, b] of P.ponts ?? []) {
    const c = [], eau = jalons(P), l = []; roy.forEach((_, i) => { if (terreDe(P, i) === a) roy.forEach((_, j) => { if (terreDe(P, j) === b) c.push([D(i, j), i, j]); }); }); c.sort((p, q) => p[0] - q[0]);
    for (const [, i, j] of c) { if (l.length === 2 || D(i, j) > 215) break; const A = fiefs[i], B = fiefs[j]; let m = null; for (let t = .2; t <= .8; t += .02) { const x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t, d = Math.min(...eau.map(q => Math.hypot(q[0] - x, q[1] - y))); if (!m || d < m.d) m = { d, x: f1(x), y: f1(y) }; }
      if (m.d > 12 || [...ponts, ...l].some(q => Math.hypot(q.x - m.x, q.y - m.y) < 105) || l.some(q => q.i === i || q.j === j)) continue; l.push({ i, j, x: m.x, y: m.y, a: Math.round(Math.atan2(B.y - A.y, B.x - A.x) * 180 / Math.PI) }); }
    if (l.length < 2) return null; for (const { i, j, ...q } of l) { routes.push([i, j]); ponts.push(q); }
  }
  for (const [i, j] of routes) { voisins[i].push(j); voisins[j].push(i); } return { roy, routes, ponts, ports };
}
function essai(graine, type) {
  const r = hasard(graine), iles = type === 'archipel', braise = type === 'braise', plan = PLANS[type]; let terre = [], mer = [];
  if (iles) [terre, mer] = semerIles(r); else if (plan) [terre, mer] = semerPlan(plan, r); else {
  for (let e = 0, min = 70; terre.length < N; e++) {
    if (e > 400) { e = 0; min *= .9; }
    const x = 80 + r() * 840, y = 70 + r() * 560;
    if (braise && Math.hypot(x - 500, y - 350) < 92) continue;
    if (((x - 500) / 405) ** 2 + ((y - 350) / 272) ** 2 < 1 && terre.every(p => Math.hypot(p[0] - x, p[1] - y) > min)) terre.push([x, y]);
  }
  mer = Array.from({ length: 24 }, (_, i) => { const a = (i + r() * .7) / 24 * Math.PI * 2, k = 1.02 + r() * .22; return [500 + Math.cos(a) * 435 * k, 350 + Math.sin(a) * 305 * k]; });
  if (braise) mer.push([500, 350]);
  }
  let sites = [...terre, ...mer];
  for (let t = 0; t < 2; t++) sites = sites.map((p, i) => i < N ? centre(cellule(sites, i)) : p);
  if (plan?.fleuve) { // les fiefs de la rive se rapprochent de l'eau, pour garder un fleuve étroit
    const eau = jalons(plan); sites = sites.map((p, i) => { if (i >= N) return p; const q = eau.reduce((a, b) => Math.hypot(b[0] - p[0], b[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? b : a), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > 105) return p; const k = Math.max(34, d * .58) / d; return [q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k]; });
  }
  const cel = terre.map((_, i) => cellule(sites, i)), aretes = new Map(), voisins = terre.map(() => []);
  if (cel.some(c => c.some(p => p[0] < 22 || p[0] > L - 22 || p[1] < 22 || p[1] > H - 22))) return null; // l'île reste entourée de mer
  const fiefs = cel.map((poly, i) => {
    let pts = [];
    poly.forEach((p, a) => {
      const q = poly[(a + 1) % poly.length], j = p[2], cle = Math.min(i, j) + '_' + Math.max(i, j); let s;
      if (j >= 0 && j < N && aretes.has(cle)) s = [...aretes.get(cle)].reverse();
      else { s = plume([p[0], p[1]], [q[0], q[1]], r); aretes.set(j < 0 ? cle + a : cle, s); }
      if (j >= 0 && j < N && Math.hypot(p[0] - q[0], p[1] - q[1]) > 9 && !voisins[i].includes(j)) { voisins[i].push(j); voisins[j].push(i); }
      pts.push(...s.slice(0, -1));
    });
    const [x, y] = centre(poly);
    return { x: f1(x), y: f1(y), d: 'M' + trace(pts) + 'Z' };
  });
  let routes = [], amenage = null;
  if (plan) { amenage = amenager(plan, fiefs, voisins); if (!amenage) return null; routes = amenage.routes; }
  if (iles) {
    if (voisins.some((l, i) => l.some(j => Math.floor(i / 7) !== Math.floor(j / 7)))) return null;
    for (const [a, b] of [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]]) {
      const c = []; for (let i = a * 7; i < a * 7 + 7; i++) for (let j = b * 7; j < b * 7 + 7; j++) c.push([Math.hypot(fiefs[i].x - fiefs[j].x, fiefs[i].y - fiefs[j].y), i, j]);
      c.sort((p, q) => p[0] - q[0]); const [, i, j] = c[0], s = c.find(p => p[1] !== i && p[2] !== j); routes.push([i, j], [s[1], s[2]]);
    }
    for (const [i, j] of routes) { voisins[i].push(j); voisins[j].push(i); }
  }
  if (distances(voisins, 0).includes(Infinity)) return null;
  // Royaumes : six graines éloignées, puis le plus petit royaume s'étend.
  const g = [Math.floor(r() * N)], roy = Array(N).fill(-1); if (iles) roy.forEach((_, i) => roy[i] = Math.floor(i / 7)); if (plan) amenage.roy.forEach((v, i) => roy[i] = v);
  while (!plan && g.length < 6) { const ds = g.map(k => distances(voisins, k)); g.push(terre.map((_, i) => i).sort((a, b) => Math.min(...ds.map(d => d[b])) - Math.min(...ds.map(d => d[a])))[0]); }
  if (!iles && !plan) g.forEach((i, k) => roy[i] = k);
  const taille = k => roy.filter(v => v === k).length;
  while (roy.includes(-1)) {
    const c = [];
    roy.forEach((v, i) => { if (v < 0) for (const j of voisins[i]) if (roy[j] >= 0) c.push([taille(roy[j]) * 1000 + Math.hypot(fiefs[i].x - fiefs[g[roy[j]]].x, fiefs[i].y - fiefs[g[roy[j]]].y), i, roy[j]]); });
    c.sort((a, b) => a[0] - b[0]); roy[c[0][1]] = c[0][2];
  }
  if ([0, 1, 2, 3, 4, 5].some(k => taille(k) < 5 || taille(k) > 9)) return null;
  const noms = melanger(NOMS, r), ter = melanger([...Array(17).fill('p'), ...Array(14).fill('f'), ...Array(11).fill('m')], r);
  fiefs.forEach((f, i) => Object.assign(f, { n: noms[i], v: voisins[i], r: roy[i], ter: ter[i] }));
  if (plan) fiefs.forEach((f, i) => { const c = plan.climat[f.r]; if (c) f.cl = c; if (c === 'ruine') f.ter = 'r'; else if (c === 'sable' && f.ter !== 'm') f.ter = 'd'; else if (c === 'neige' && f.ter === 'p') f.ter = 'f'; else if (type === 'rive' && f.ter === 'm') f.ter = 'f'; if (amenage.ports.includes(i)) f.port = 1; });
  let cote = '', front = '';
  for (const [cle, s] of aretes) { const [a, b] = cle.split('_').map(Number), t = 'M' + trace(s); if (a < 0 || b >= N || isNaN(b)) cote += t; else if (roy[a] !== roy[b]) front += t; }
  let cratere = '';
  if (braise) { const c = N + mer.length - 1, pts = []; for (const p of cellule(sites, c)) { const s = p[2] < N && aretes.get(p[2] + '_' + c); if (!s) return null; pts.push(...[...s].reverse().slice(0, -1)); } cratere = 'M' + trace(pts) + 'Z'; }
  return { fiefs, cote, front, routes, cratere, ...(plan?.ponts && { ponts: amenage.ponts }), royaumes: plan ? plan.royaumes : iles ? ILES : braise ? FOYERS : ROYAUMES };
}
export function creerCarte(type, graine) {
  if (type === 'terre') return { ...structuredClone(TERRE), id: type, fixe: true };
  for (let e = 0; e < 800; e++) { const c = essai(graine + e * 7919 | 0, type); if (c) return { ...c, id: type + graine }; }
  throw new Error('carte impossible'); }

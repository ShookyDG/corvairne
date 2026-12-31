// Dessine la carte de Corvaine en SVG et les blasons des maisons.
import { L, H, CARTES, creerCarte } from './carte.js';
import { TRACES } from './terre.js';
import { MAISONS, MODES, bonusRoyaume, nocturne, royal, LIEUX, MORTS } from './jeu.js';
const EMBLEMES = {
  tour: 'M-6 8V-3H-8V-8H-5V-6H-2V-8H2V-6H5V-8H8V-3H6V8H2V3H-2V8Z',
  poisson: 'M-9 0Q-2-8 5 0L9-5V5L5 0Q-2 8-9 0Z',
  feuille: 'M0-9Q8-2 1 6L1 9H-1L-1 6Q-8-2 0-9Z',
  soleil: 'M0-9L2-4 6-6 4-2 9 0 4 2 6 6 2 4 0 9-2 4-6 6-4 2-9 0-4-2-6-6-2-4Z',
  lune: 'M3-8A8 8 0 1 0 3 8 6.5 6.5 0 1 1 3-8Z',
  etoile: 'M0-9L2.4-2.4 9 0 2.4 2.4 0 9-2.4 2.4-9 0-2.4-2.4Z',
};
const ECU = 'M-13-14H13V0Q13 11 0 17Q-13 11-13 0Z';
export const blason = (m, cl = 'blason') => `<svg class="${cl}" viewBox="-15 -16 30 35" aria-hidden="true"><path d="${ECU}" fill="${MAISONS[m].c}" stroke="#0d1f26" stroke-width="2.5"/><path d="${EMBLEMES[MAISONS[m].e]}" fill="#fff8e4"/></svg>`;
const PIN = (x, y, s) => `<path d="M${x - 1.6 * s} ${y + 5 * s}h${3.2 * s}v${5 * s}h${-3.2 * s}Z" fill="#4a2f1c"/><path d="M${x} ${y - 16 * s}L${x + 7 * s} ${y - 4 * s}H${x + 3.5 * s}L${x + 9.5 * s} ${y + 6 * s}H${x - 9.5 * s}L${x - 3.5 * s} ${y - 4 * s}H${x - 7 * s}Z" fill="#1f4a33"/><path d="M${x} ${y - 16 * s}L${x} ${y + 6 * s}H${x - 9.5 * s}L${x - 3.5 * s} ${y - 4 * s}H${x - 7 * s}Z" fill="#3b7a4d"/>`;
const PIC = (x, y, s) => `<path d="M${x - 18 * s} ${y + 9 * s}L${x - 2 * s} ${y - 18 * s}L${x + 18 * s} ${y + 9 * s}Z" fill="#5b5048"/><path d="M${x - 18 * s} ${y + 9 * s}L${x - 2 * s} ${y - 18 * s}L${x + 3 * s} ${y + 9 * s}Z" fill="#93877a"/><path d="M${x - 2 * s} ${y - 18 * s}L${x + 6 * s} ${y - 7 * s}L${x + 1 * s} ${y - 9 * s}L${x - 3 * s} ${y - 4 * s}L${x - 5 * s} ${y - 8 * s}L${x - 9 * s} ${y - 6 * s}Z" fill="#fffaf0"/>`;
const CHAMP = (x, y) => `<path d="M${x - 14} ${y + 6}q14-11 28 0M${x - 12} ${y}q12-10 24 0M${x - 8} ${y - 6}q8-7 16 0" fill="none" stroke="#f2d77a" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`;
const FERME = (x, y) => `<path d="M${x - 7} ${y - 1}h14v9h-14Z" fill="#f7e8c6" stroke="#3a261a" stroke-width="1.2"/><path d="M${x - 10} ${y}L${x} ${y - 10}L${x + 10} ${y}Z" fill="#a8432f" stroke="#3a261a" stroke-width="1.2"/><path d="M${x - 2} ${y + 3}h4v5h-4Z" fill="#3a261a"/>`;
const NEIGE = (x, y, s) => PIN(x, y, s) + `<path d="M${x} ${y - 16 * s}L${x + 4.5 * s} ${y - 8 * s}L${x + s} ${y - 10 * s}L${x - 4.5 * s} ${y - 8 * s}ZM${x - 8 * s} ${y + 4 * s}L${x - 3 * s} ${y - 3 * s}L${x + 3 * s} ${y - 3 * s}L${x + 8 * s} ${y + 4 * s}L${x} ${y + s}Z" fill="#f4f9ff"/>`;
const DUNE = (x, y) => `<path d="M${x - 18} ${y + 7}Q${x - 5} ${y - 12} ${x + 5} ${y - 5}Q${x + 13} ${y} ${x + 18} ${y + 7}Z" fill="#e6bb72"/><path d="M${x + 5} ${y - 5}Q${x + 13} ${y} ${x + 18} ${y + 7}H${x}Q${x + 7} ${y + 1} ${x + 5} ${y - 5}Z" fill="#b98445"/>`;
const PALME = (x, y) => `<path d="M${x} ${y + 9}Q${x + 3} ${y - 2} ${x} ${y - 9}" stroke="#5a3a20" stroke-width="3" fill="none"/><path d="M${x} ${y - 9}Q${x - 9} ${y - 17} ${x - 13} ${y - 5}Q${x - 7} ${y - 11} ${x} ${y - 9}Q${x + 9} ${y - 17} ${x + 13} ${y - 5}Q${x + 7} ${y - 11} ${x} ${y - 9}Q${x - 1} ${y - 19} ${x + 5} ${y - 19}Q${x + 3} ${y - 13} ${x} ${y - 9}Z" fill="#3f8a55"/>`;
const RUINE = (x, y) => `<path d="M${x - 11} ${y + 9}V${y - 13}L${x - 6} ${y - 9}L${x - 3} ${y - 16}L${x + 1} ${y - 6}L${x + 5} ${y - 9}V${y + 9}Z" fill="#a39a8c" stroke="#1c1a18" stroke-width="1.400" stroke-linejoin="round"/><path d="M${x + 5} ${y + 9}V${y - 1}L${x + 10} ${y + 2}L${x + 13} ${y + 9}Z" fill="#746c62" stroke="#1c1a18" stroke-width="1.200"/><path d="M${x - 8} ${y - 4}h3.500v5h-3.500ZM${x - 1} ${y - 1}h3.500v5h-3.500Z" fill="#24211e"/>`;
const ANCRE = '<circle r="12" fill="#12303a" stroke="#ffd98a" stroke-width="2.400"/><path d="M0-5V7M-3.500-2H3.500M-6 2Q-5 7 0 7 5 7 6 2" fill="none" stroke="#fff3cf" stroke-width="2.200" stroke-linecap="round"/><circle cy="-6.500" r="1.900" fill="none" stroke="#fff3cf" stroke-width="1.600"/>';
const PONT = '<path d="M-40-11H40V11H-40Z" fill="#06121a" opacity=".4" transform="translate(2 6)"/><path d="M-40-9H40V9H-40Z" fill="#b59a72" stroke="#1d130c" stroke-width="2.200"/><path d="M-30-9V9M-20-9V9M-10-9V9M0-9V9M10-9V9M20-9V9M30-9V9" stroke="#7a6040" stroke-width="1.600"/><path d="M-41-10H41M-41 10H41" stroke="#efe0bd" stroke-width="3" stroke-linecap="round"/>';
const NOYE = '<path d="M-40-9H-22L-26-2-20 4-25 9H-40ZM40-9H24L20-3 26 3 21 9H40Z" fill="#8f7a5c" stroke="#1d130c" stroke-width="2.200" stroke-linejoin="round"/><path d="M-15-4q5-5 10 0t10 0 10 0M-15 5q5-5 10 0t10 0 10 0" fill="none" stroke="#bfe6ee" stroke-width="2.600" stroke-linecap="round"/>';
const TEINTES = { neige: ['#f2f8ff', .42], sable: ['#ffcf7a', .26], ruine: ['#2a2622', .3] };
const decor = f => { const { x, y } = f; if (f.ter === 'r') return RUINE(x - 29, y - 14) + RUINE(x + 28, y - 18); if (f.ter === 'd') return DUNE(x - 27, y - 15) + (Math.round(x) % 2 ? PALME(x + 27, y - 16) : DUNE(x + 26, y - 18)); if (f.cl === 'neige' && f.ter === 'f') return NEIGE(x - 30, y - 12, 1) + NEIGE(x + 30, y - 14, .95) + NEIGE(x - 18, y - 24, 1.1); return f.ter === 'f' ? PIN(x - 31, y - 12, 1) + PIN(x + 31, y - 14, .95) + PIN(x - 18, y - 23, 1.1) + PIN(x + 18, y - 25, .95) : f.ter === 'm' ? PIC(x - 21, y - 23, 1) + PIC(x + 22, y - 20, .85) : CHAMP(x - 26, y - 19) + FERME(x + 26, y - 20); };
const ROSE = '<g class="rose" transform="translate(64 634)"><circle r="40"/><circle r="33"/><path d="M0-48L7-7 0 0-7-7ZM0 48L7 7 0 0-7 7ZM-48 0L-7-7 0 0-7 7ZM48 0L7-7 0 0 7 7Z"/><path d="M22-22L5-3 3-5ZM-22-22L-5-3-3-5ZM22 22L5 3 3 5ZM-22 22L-5 3-3 5Z"/><text y="-52">N</text></g>';
// Grain de parchemin, dessiné une seule fois puis répété sur les terres.
let grain; function grainImage() {
  if (grain) return grain; const T = 192, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'), im = x.createImageData(T, T), couches = [[12, .3], [32, .35], [96, .35]].map(([n, v]) => ({ n, v, b: Array.from({ length: n * n }, Math.random) })), f = t => t * t * (3 - 2 * t);
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { let s = 0; for (const { n, v, b } of couches) { const u = i / T * n, w = j / T * n, a = Math.floor(u), d = Math.floor(w), p = f(u - a), q = f(w - d), z = (k, l) => b[l % n * n + k % n]; s += v * ((z(a, d) * (1 - p) + z(a + 1, d) * p) * (1 - q) + (z(a, d + 1) * (1 - p) + z(a + 1, d + 1) * p) * q); } const o = (j * T + i) * 4, k = s > .5 ? 255 : 0; im.data[o] = im.data[o + 1] = k; im.data[o + 2] = k * .85; im.data[o + 3] = Math.min(255, Math.abs(s - .5) * 520); }
  x.putImageData(im, 0, 0); return grain = c.toDataURL();
}
let numero = 0;
export const THEMES = { corvaine: ['#1c5560', '#2a6d78', '#3b8791', '#2f7480'], terre: ['#1b4663', '#245877', '#33708f', '#2b6283'], archipel: ['#1b4f5e', '#2c7f86', '#56aaa3', '#3a7685'], braise: ['#2a2433', '#43303f', '#6b3f45', '#3b3244'], rivages: ['#173f5c', '#225a78', '#3f86a0', '#2c6c8a'], rive: ['#25322f', '#34463f', '#4f6b5d', '#3e5549'] };
export const themeDe = g => nocturne(g) ? ['#101a2e', '#1c2c44', '#33475c', '#2a3d55'] : royal(g) ? ['#2a1d3d', '#3d2b57', '#5d4579', '#493566'] : THEMES[g.monde];
export const VERDATRE = '#7d9440';
const CRANE = '<path d="M-11-22Q-12-38 0-38 12-38 11-22L7-19V-13H-7V-19Z" fill="#e9ecc9" stroke="#141a10" stroke-width="2.200" stroke-linejoin="round"/><circle cx="-4.500" cy="-26" r="3" fill="#141a10"/><circle cx="4.500" cy="-26" r="3" fill="#141a10"/><path d="M-3-18V-14M0-18V-14M3-18V-14" stroke="#141a10" stroke-width="1.300"/>';
const TOMBE = '<ellipse cy="12" rx="27" ry="7" fill="#0a0f14" opacity=".55"/><path d="M-22 11V-4Q-22-14-13-14-4-14-4-4V11ZM5 11V-8M-1-2H11" fill="#8f98a3" stroke="#10161c" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/><path d="M5 11V-8M-1-2H11" stroke="#c5ccd3" stroke-width="4" stroke-linecap="round"/><path d="M13 11V1Q13-6 19-6 25-6 25 1V11Z" fill="#767f8b" stroke="#10161c" stroke-width="2.500"/><path d="M-17-3H-9M-17 2H-9" stroke="#4d5661" stroke-width="2"/>';
// Dessins du Trône Vacant : le siège de pierre, le château et l'étal du marché.
const PLACES = {
  trone: '<ellipse cy="15" rx="26" ry="6" fill="#0a0714" opacity=".55"/><path d="M-22 15V9H22V15ZM-17 9V4H17V9Z" fill="#8d86a6" stroke="#171026" stroke-width="2.2" stroke-linejoin="round"/><path d="M-12 4V-20Q0-31 12-20V4Z" fill="#b9b2cf" stroke="#171026" stroke-width="2.2" stroke-linejoin="round"/><path d="M-7.500-6V-17Q0-24 7.500-17V-6Z" fill="#8a2f4a" stroke="#171026" stroke-width="1.400"/><path d="M-16 4V-6H-10V4ZM10 4V-6H16V4Z" fill="#a59dbf" stroke="#171026" stroke-width="2"/><path d="M-10-4H10V4H-10Z" fill="#a83a58" stroke="#171026" stroke-width="1.600"/><path d="M-9-28L-11-39-5-34 0-42 5-34 11-39 9-28Z" fill="#ffc94d" stroke="#3a2208" stroke-width="1.800" stroke-linejoin="round"/>',
  chateau: '<ellipse cy="13" rx="26" ry="6" fill="#0a0714" opacity=".5"/><path d="M-13 12V-5H-9V-1H-5V-5H-2V-1H2V-5H5V-1H9V-5H13V12Z" fill="#cfc4ae" stroke="#1b1410" stroke-width="2" stroke-linejoin="round"/><path d="M-23 13V-13H-19V-9H-16V-13H-13V-9H-10V13ZM10 13V-9H13V-13H16V-9H19V-13H23V13Z" fill="#e6dcc6" stroke="#1b1410" stroke-width="2" stroke-linejoin="round"/><path d="M-4 12V6Q0 1 4 6V12Z" fill="#33231a"/><path d="M-16.500-13V-27L-6-23-16.500-19" fill="#ffc94d" stroke="#1b1410" stroke-width="1.600" stroke-linejoin="round"/><path d="M-17-3V2M17-3V2" stroke="#33231a" stroke-width="2.600"/>',
  marche: '<ellipse cy="13" rx="23" ry="5" fill="#0a0714" opacity=".5"/><path d="M-17 12V-5M17 12V-5" stroke="#4a2f1c" stroke-width="3.500"/><path d="M-19 3H19V12H-19Z" fill="#9a6234" stroke="#1b1410" stroke-width="1.800"/><path d="M-22-5L-17-17H17L22-5Z" fill="#fff3d6" stroke="#1b1410" stroke-width="1.800" stroke-linejoin="round"/><path d="M-13.500-5L-10.500-17H-3.500L-4.500-5ZM4.500-5L3.500-17H10.500L13.500-5Z" fill="#2f8f7a"/><circle cx="-8" cy="1" r="4" fill="#ffc94d" stroke="#6b3f10" stroke-width="1.300"/><circle cx="0" cy="1" r="4" fill="#ffc94d" stroke="#6b3f10" stroke-width="1.300"/><circle cx="8" cy="1" r="4" fill="#ffc94d" stroke="#6b3f10" stroke-width="1.300"/>',
};
export const lieu = t => `<svg class="lieu" viewBox="-26 -44 52 66" aria-hidden="true">${PLACES[t]}</svg>`;
const COULEURS = ['#c9804a', '#6f9ec2', '#7fae6b', '#d6b95a', '#a883bd', '#c9c2b0'];
const LAVE = 'fill="#e8582a" stroke="#ffc94d" stroke-width="5" stroke-linejoin="round"', traces = c => c.fixe ? { d: TRACES.d, cote: TRACES.cote, front: TRACES.front } : { d: c.fiefs.map(f => f.d), cote: c.cote, front: c.front };
// Une route qui passe par le bord de la carte est dessinée en deux morceaux.
const route = (a, b) => Math.abs(a.x - b.x) > 600 ? `M${a.x} ${a.y}L${a.x < b.x ? 0 : L} ${(a.y + b.y) / 2}M${b.x} ${b.y}L${a.x < b.x ? L : 0} ${(a.y + b.y) / 2}` : `M${a.x} ${a.y}L${b.x} ${b.y}`;
const vignettes = {};
function vignette(id) {
  if (vignettes[id]) return vignettes[id]; const c = creerCarte(id, 7), D = traces(c), T = THEMES[id];
  return vignettes[id] = `<svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><rect width="${L}" height="${H}" fill="${T[0]}"/><path d="${D.cote}" fill="none" stroke="${T[1]}" stroke-width="36" stroke-linejoin="round"/><path d="${c.routes.map(([a, b]) => route(c.fiefs[a], c.fiefs[b])).join('')}" stroke="#fff6dc" stroke-width="6" stroke-dasharray="16 12" fill="none"/>${c.fiefs.map((f, i) => `<path d="${D.d[i]}" fill-rule="evenodd" fill="${COULEURS[f.r]}" stroke="#14272e" stroke-width="3"/>${f.cl ? `<path d="${D.d[i]}" fill="${TEINTES[f.cl][0]}" opacity="${TEINTES[f.cl][1] + .15}"/>` : ''}`).join('')}${(c.ponts ?? []).map(p => `<g transform="translate(${p.x} ${p.y}) rotate(${p.a}) scale(1.3)">${PONT}</g>`).join('')}${c.fiefs.filter(f => f.port).map(f => `<g transform="translate(${f.x} ${f.y}) scale(2)">${ANCRE}</g>`).join('')}${c.cratere ? `<path d="${c.cratere}" ${LAVE}/>` : ''}</svg>`;
}
export const choixCartes = (choisie, tag = 'button', but = '') => `<div class="mondes">${Object.entries(CARTES).map(([id, c]) => `<${tag} class="monde ${id === choisie ? 'actif' : ''}" ${tag === 'button' ? `data-monde="${id}" aria-pressed="${id === choisie}"` : ''}>${vignette(id)}<b>${c.n}</b>${c.mode ? `<em class="${c.mode === but || (c.mode === 'nuit' && but === 'veillee') ? 'ideale' : ''}">Faite pour ${MODES[c.mode].n}</em>` : ''}<small>${c.d}</small></${tag}>`).join('')}</div>`;
const NEUTRE = '#c9b384';

// Cherche pour le nom d'un royaume l'endroit qui gêne le moins les soldats.
function placer(F, r, n, pris) {
  const l = F.filter(f => f.r === r), cx = l.reduce((s, f) => s + f.x, 0) / l.length, cy = l.reduce((s, f) => s + f.y, 0) / l.length, w = n.length * 5.6; let m = null;
  for (const f of l) for (const dy of [50, 58, -52, 66]) for (const dx of [0, -25, 25, -50, 50, -75, 75]) {
    const x = Math.max(w + 12, Math.min(L - w - 12, f.x + dx)), y = f.y + dy; let s = Math.hypot(x - cx, y - cy) * .5;
    for (const q of F) { const ox = w + 24 - Math.abs(q.x - x), haut = y - 24 - (q.y + 26), bas = q.y - 42 - (y + 6); if (ox > 0 && haut < 0 && bas < 0) s += 400 + ox * 5; }
    for (const q of pris) if (Math.abs(q.x - x) < w + q.w + 8 && Math.abs(q.y - y) < 30) s += 2000;
    let proche = F[0]; for (const q of F) if (Math.hypot(q.x - x, q.y - y) < Math.hypot(proche.x - x, proche.y - y)) proche = q; if (proche.r !== r) s += 300;
    if (!m || s < m.s) m = { s, x, y };
  }
  pris.push({ ...m, w }); return m;
}
export function creerCarteVue(el, { clic, noms = false } = {}) {
  let cle = '', prec = null, noeuds = [], uid = '';
  function base(g) {
    const T = themeDe(g), sombre = nocturne(g), D = traces(g.carte), poses = g.carte.cratere ? [325, 350, 375].map(y => ({ x: 500, y, w: 45 })) : [], F = g.carte.fiefs, terre = D.d.join(''), u = 'c' + ++numero;
    el.style.background = T[0];
    el.innerHTML = `<svg class="carte ${g.carte.fixe ? 'petits' : ''}" viewBox="0 0 ${L} ${H}" role="group" aria-label="Carte : ${CARTES[g.monde].n}"><defs>
        <radialGradient id="${u}mer" cx=".45" cy=".4" r=".75"><stop offset="0" stop-color="${T[1]}"/><stop offset="1" stop-color="${T[0]}"/></radialGradient>
        <linearGradient id="${u}jour" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff4d0" stop-opacity=".34"/><stop offset=".5" stop-color="#fff4d0" stop-opacity="0"/><stop offset="1" stop-color="#0b1a2a" stop-opacity=".36"/></linearGradient>
        <linearGradient id="${u}or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e9b84a"/><stop offset="1" stop-color="#8f5f1c"/></linearGradient><linearGradient id="${u}ecu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b4c57"/><stop offset="1" stop-color="#0b1a20"/></linearGradient>
        <radialGradient id="${u}lave"><stop offset="0" stop-color="#fff0a0"/><stop offset=".35" stop-color="#ffae3a"/><stop offset="1" stop-color="#c9341c"/></radialGradient>
        <pattern id="${u}grain" width="192" height="192" patternUnits="userSpaceOnUse"><image href="${grainImage()}" width="192" height="192"/></pattern></defs>
      <rect x="-400" y="-300" width="1800" height="1300" fill="${T[0]}"/><rect width="${L}" height="${H}" fill="url(#${u}mer)"/>${g.carte.fixe || ['archipel', 'rive'].includes(g.monde) ? '' : g.monde === 'rivages' ? ROSE.replace('64 634', '516 628') : ROSE}
      <g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${D.cote}" stroke="${T[1]}" stroke-width="58"/><path class="haut-fond" d="${D.cote}" stroke="${T[2]}" stroke-width="30"/><path class="ecume" d="${D.cote}" stroke="#fffdf0" stroke-width="13" stroke-opacity=".3"/></g>
      <g class="liens"></g>
      <path d="${terre}" transform="translate(5 ${g.carte.fixe ? 9 : 15})" fill="#06121a" opacity=".38"/><path d="${terre}" transform="translate(0 ${g.carte.fixe ? 4 : 9})" fill="${g.monde === 'braise' ? '#3c1f1c' : '#5a4027'}" stroke="#1d130c" stroke-width="3"/>
      <g>${F.map((f, i) => `<path class="fief" data-i="${i}" fill-rule="evenodd" d="${D.d[i]}"/>`).join('')}</g>
      <g pointer-events="none">${F.map((f, i) => f.cl ? `<path d="${D.d[i]}" fill="${TEINTES[f.cl][0]}" opacity="${TEINTES[f.cl][1]}"/>` : '').join('')}<path class="terre-entiere" d="${terre}" fill-rule="evenodd" fill="url(#${u}grain)" opacity=".26"/><path d="${terre}" fill-rule="evenodd" fill="url(#${u}jour)"/></g>
      <g class="decor">${F.filter(f => f.ter).map(decor).join('')}</g>
      ${sombre ? `<path d="${terre}" fill-rule="evenodd" fill="#0b1230" opacity=".34" pointer-events="none"/>` : ''}<g fill="none" pointer-events="none" stroke-linejoin="round" stroke-linecap="round"><path d="${D.front}" stroke="#14202a" stroke-width="7.500"/><path d="${D.front}" stroke="#f6dc94" stroke-width="2.600" stroke-dasharray="8 7"/><path d="${D.cote}" stroke="#14202a" stroke-width="${g.carte.fixe ? 2.5 : 5}"/><path d="${D.cote}" stroke="#fff3cf" stroke-width="${g.carte.fixe ? .8 : 1.6}" stroke-opacity=".7"/></g>${g.carte.cratere ? `<path class="lave" d="${g.carte.cratere}" fill="url(#${u}lave)" stroke="#3a1512" stroke-width="8" stroke-linejoin="round"/>` : ''}
      <g class="ponts" pointer-events="none"></g><g class="dangers" pointer-events="none"></g><g pointer-events="none">${F.map(f => f.port ? `<g transform="translate(${f.x - 27} ${f.y + 20})">${ANCRE}</g>` : '').join('')}</g><g class="lueurs" pointer-events="none"></g>
      ${noms ? `<g class="royaumes">${g.carte.royaumes.map((n, r) => { const { x, y } = placer(F, r, n + ' +0', poses); return `<text x="${x}" y="${y}">${n} <tspan>+${bonusRoyaume(g, r)}</tspan></text>`; }).join('')}</g>` : ''}
      <g class="pions" pointer-events="none">${F.map(f => `<g transform="translate(${f.x} ${f.y})"><g class="pion"></g></g>`).join('')}</g><g class="fleche" pointer-events="none"></g></svg>`;
    const fs = el.querySelectorAll('.fief'), ps = el.querySelectorAll('.pion');
    noeuds = F.map((_, i) => ({ f: fs[i], p: ps[i] })); uid = u; prec = null;
    if (clic) { el.querySelector('svg').onclick = e => { const i = e.target.dataset?.i; clic(i === undefined ? -1 : +i); };
      fs.forEach((n, i) => { n.setAttribute('tabindex', '0'); n.setAttribute('role', 'button'); n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clic(i); } }; }); }
  }
  return (g, { sel = -1, cible = -1, actifs = null, trait: lien = null } = {}) => {
    const c = g.carte.id + g.but; if (c !== cle) { cle = c; base(g); }
    g.fiefs.forEach((f, i) => {
      const { f: nf, p } = noeuds[i], col = f.o === MORTS ? VERDATRE : f.o < 0 ? NEUTRE : MAISONS[g.joueurs[f.o].mai].c, C = g.carte.fiefs[i];
      nf.style.fill = col; nf.setAttribute('class', 'fief' + (actifs && !actifs.includes(i) && i !== sel && i !== cible ? ' eteint' : ''));
      if (clic) nf.setAttribute('aria-label', `${C.n}, ${f.o === MORTS ? 'tenu par les morts' : f.o < 0 ? 'libre' : g.joueurs[f.o].nom}, ${f.t} soldats${g.lieux[i] ? ', ' + LIEUX[g.lieux[i]].n : ''}`);
      const h = `${f.o === MORTS ? CRANE : f.t >= 5 ? '<path d="M-19-22L15 17M19-22L-15 17" stroke="#10181c" stroke-width="7" stroke-linecap="round"/><path d="M-19-22L15 17M19-22L-15 17" stroke="#dfe7ea" stroke-width="3.500" stroke-linecap="round"/><path d="M9 18l9-7M-9 18l-9-7" stroke="#e9b84a" stroke-width="4" stroke-linecap="round"/>' : ''}<path d="${ECU}" transform="translate(2 4) scale(1.36)" fill="#0008"/><path d="${ECU}" transform="scale(1.36)" fill="url(#${uid}ecu)" stroke="url(#${uid}or)" stroke-width="2.200"/><path d="M-16.500-17.500H16.500V-10.500H-16.500Z" fill="${col}"/><text y="13">${f.t}</text>${f.t >= 10 && f.o !== MORTS ? `<path d="M-13-20L-15-33-7-27 0-37 7-27 15-33 13-20Z" fill="url(#${uid}or)" stroke="#2a1a0a" stroke-width="1.800" stroke-linejoin="round"/>` : ''}`;
      if (p.h !== h) { p.h = h; p.innerHTML = h; if (prec) { p.classList.remove('saute'); void p.getBoundingClientRect(); p.classList.add('saute'); } }
    });
    el.querySelectorAll('.royaumes text').forEach((e, r) => { const o = g.carte.fiefs.flatMap((c, i) => c.r === r ? [g.fiefs[i].o] : []), k = o.every(v => v === o[0]) ? o[0] : -1; e.classList.toggle('tenu', k >= 0); });
    const F = g.carte.fiefs, D = traces(g.carte), trait = (i, cl) => i >= 0 ? `<path class="${cl}" d="${D.d[i]}"/>` : '';
    el.querySelector('.lueurs').innerHTML = (actifs || []).filter(i => i !== sel && i !== cible).map(i => trait(i, 'possible')).join('') + trait(sel, 'choisi') + trait(cible, 'vise');
    const ponts = g.carte.ponts; if (ponts) el.querySelector('.ponts').innerHTML = ponts.map((p, r) => `<g transform="translate(${p.x} ${p.y}) rotate(${p.a})">${g.fermees.includes(r) ? NOYE : PONT}</g>`).join('');
    el.querySelector('.liens').innerHTML = ponts ? '' : g.carte.routes.map(([a, b], r) => `<path class="lien ${g.fermees.includes(r) ? 'ferme' : ''}" d="${route(F[a], F[b])}"/>`).join('');
    el.querySelector('.dangers').innerHTML = g.fermees.map(r => { if (ponts) return ''; const [a, b] = g.carte.routes[r].map(i => F[i]); return `<g transform="translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2})"><circle r="17" fill="#12303a" stroke="#ff8a6a" stroke-width="3"/><path d="M3-11L-6 2H0L-3 11 7-3H1Z" fill="#ffd257"/></g>`; }).join('')
      + g.feu.map(i => `${trait(i, 'menace')}<path transform="translate(${F[i].x + 25} ${F[i].y - 20}) scale(1.15)" d="M0-15Q10-6 9 3 8 12 0 12-8 12-9 4-9-1-5-6-4-1-1-2 2-8 0-15Z" fill="#ff7a2f" stroke="#2a1a1c" stroke-width="2"/>`).join('')
      + Object.entries(g.lieux).map(([i, t]) => { const z = g.carte.fixe ? .58 : t === 'trone' ? .95 : .78; return `${t === 'trone' ? `<path class="siege" d="${D.d[i]}"/>` : ''}<g transform="translate(${F[i].x + (g.carte.fixe ? 18 : 27)} ${F[i].y + (g.carte.fixe ? 14 : 20)}) scale(${z})">${PLACES[t]}</g>`; }).join('')
      + g.tombes.map(i => `<path class="cimetiere" d="${D.d[i]}"/><g transform="translate(${F[i].x + (g.carte.fixe ? 17 : 25)} ${F[i].y + (g.carte.fixe ? 17 : 25)}) scale(${g.carte.fixe ? .55 : .8})">${TOMBE}</g>`).join('') + `<g class="hordes">${g.vagues.map(v => fleche(F[v.de], F[v.vers])).join('')}</g>`;
    const l = sel >= 0 && cible >= 0 ? [sel, cible] : lien; el.querySelector('.fleche').innerHTML = l ? fleche(F[l[0]], F[l[1]]) : '';
    prec = g;
  };
}
function fleche(a, b) {
  if (Math.abs(a.x - b.x) > 600) { const s = a.x < b.x ? -L : L; return fleche(a, { x: b.x + s, y: b.y }) + fleche({ x: a.x - s, y: a.y }, b); }
  const d = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, x1 = a.x + ux * 24, y1 = a.y + uy * 24, x2 = b.x - ux * 30, y2 = b.y - uy * 30;
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${x2 - ux * 14 - uy * 11} ${y2 - uy * 14 + ux * 11}L${x2} ${y2}L${x2 - ux * 14 + uy * 11} ${y2 - uy * 14 - ux * 11}"/>`;
}

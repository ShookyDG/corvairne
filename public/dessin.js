// Dessine la carte de Corvaine en SVG et les blasons des maisons.
import { L, H, ROYAUMES } from './carte.js';
import { MAISONS, bonusRoyaume } from './jeu.js';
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
const PIN = (x, y, s) => `<path d="M${x} ${y - 15 * s}L${x + 7 * s} ${y - 3 * s}H${x + 3 * s}L${x + 9 * s} ${y + 6 * s}H${x - 9 * s}L${x - 3 * s} ${y - 3 * s}H${x - 7 * s}Z"/>`;
const PIC = (x, y, s) => `<path d="M${x - 17 * s} ${y + 8 * s}L${x - 3 * s} ${y - 16 * s}L${x + 3 * s} ${y - 8 * s}L${x + 7 * s} ${y - 12 * s}L${x + 18 * s} ${y + 8 * s}Z"/><path class="neige" d="M${x - 3 * s} ${y - 16 * s}L${x - 8 * s} ${y - 7 * s}L${x - 4 * s} ${y - 9 * s}L${x - 1 * s} ${y - 5 * s}L${x + 3 * s} ${y - 8 * s}Z"/>`;
const CHAMP = (x, y) => `<path class="trait" d="M${x - 12} ${y + 5}q12-9 24 0M${x - 10} ${y - 1}q10-8 20 0M${x - 7} ${y - 7}q7-6 14 0"/>`;
const decor = f => { const { x, y } = f; return f.ter === 'f' ? PIN(x - 30, y - 12, 1) + PIN(x - 15, y - 24, 1.1) + PIN(x + 30, y - 14, .95) + PIN(x + 16, y - 26, .9) : f.ter === 'm' ? PIC(x - 20, y - 24, 1) + PIC(x + 21, y - 21, .85) : CHAMP(x - 24, y - 20) + CHAMP(x + 25, y - 18); };
const NEUTRE = '#c9b384';

// Cherche pour le nom d'un royaume l'endroit qui gêne le moins les soldats.
function placer(F, r, n, pris) {
  const l = F.filter(f => f.r === r), cx = l.reduce((s, f) => s + f.x, 0) / l.length, cy = l.reduce((s, f) => s + f.y, 0) / l.length, w = n.length * 5.6; let m = null;
  for (const f of l) for (const dy of [50, 58, -52, 66]) for (const dx of [0, -25, 25, -50, 50, -75, 75]) {
    const x = f.x + dx, y = f.y + dy; let s = Math.hypot(x - cx, y - cy) * .5;
    for (const q of F) { const ox = w + 24 - Math.abs(q.x - x), haut = y - 24 - (q.y + 26), bas = q.y - 42 - (y + 6); if (ox > 0 && haut < 0 && bas < 0) s += 400 + ox * 5; }
    for (const q of pris) if (Math.abs(q.x - x) < w + q.w + 8 && Math.abs(q.y - y) < 30) s += 2000;
    let proche = F[0]; for (const q of F) if (Math.hypot(q.x - x, q.y - y) < Math.hypot(proche.x - x, proche.y - y)) proche = q; if (proche.r !== r) s += 300;
    if (!m || s < m.s) m = { s, x, y };
  }
  pris.push({ ...m, w }); return m;
}
export function creerCarteVue(el, { clic, noms = false } = {}) {
  let cle = '', prec = null, noeuds = [];
  function base(g) {
    const poses = [], F = g.carte.fiefs, vagues = Array.from({ length: 46 }, (_, i) => { const x = (i * 397) % 1000, y = (i * 211 + i * i * 13) % 700; return `M${x} ${y}q7-6 14 0t14 0`; }).join('');
    el.innerHTML = `<svg class="carte" viewBox="0 0 ${L} ${H}" role="group" aria-label="Carte de Corvaine">
      <rect width="${L}" height="${H}" fill="#1c5560"/><path d="${vagues}" fill="none" stroke="#2f7480" stroke-width="2"/>
      <g fill="none" stroke-linejoin="round"><path d="${g.carte.cote}" stroke="#2a6d78" stroke-width="58" stroke-linecap="round"/><path d="${g.carte.cote}" stroke="#3b8791" stroke-width="28" stroke-linecap="round"/></g>
      <g>${F.map((f, i) => `<path class="fief" data-i="${i}" d="${f.d}"/>`).join('')}</g>
      <g class="decor">${F.map(decor).join('')}</g>
      <g fill="none" pointer-events="none" stroke-linejoin="round" stroke-linecap="round"><path d="${g.carte.front}" stroke="#14272e" stroke-width="7"/><path d="${g.carte.front}" stroke="#f0d99a" stroke-width="2.4" stroke-dasharray="7 7"/><path d="${g.carte.cote}" stroke="#14272e" stroke-width="5"/></g>
      <g class="lueurs" pointer-events="none"></g>
      ${noms ? `<g class="royaumes">${ROYAUMES.map((n, r) => { const { x, y } = placer(F, r, n + ' +0', poses); return `<text x="${x}" y="${y}">${n} <tspan>+${bonusRoyaume(g, r)}</tspan></text>`; }).join('')}</g>` : ''}
      <g class="pions" pointer-events="none">${F.map(f => `<g transform="translate(${f.x} ${f.y})"><g class="pion"></g></g>`).join('')}</g><g class="fleche" pointer-events="none"></g></svg>`;
    const fs = el.querySelectorAll('.fief'), ps = el.querySelectorAll('.pion');
    noeuds = F.map((_, i) => ({ f: fs[i], p: ps[i] })); prec = null;
    if (clic) { el.querySelector('svg').onclick = e => { const i = e.target.dataset?.i; clic(i === undefined ? -1 : +i); };
      fs.forEach((n, i) => { n.setAttribute('tabindex', '0'); n.setAttribute('role', 'button'); n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clic(i); } }; }); }
  }
  return (g, { sel = -1, cible = -1, actifs = null, trait: lien = null } = {}) => {
    const c = g.carte.cote; if (c !== cle) { cle = c; base(g); }
    g.fiefs.forEach((f, i) => {
      const { f: nf, p } = noeuds[i], col = f.o < 0 ? NEUTRE : MAISONS[g.joueurs[f.o].mai].c, C = g.carte.fiefs[i];
      nf.style.fill = col; nf.setAttribute('class', 'fief' + (actifs && !actifs.includes(i) && i !== sel && i !== cible ? ' eteint' : ''));
      if (clic) nf.setAttribute('aria-label', `${C.n}, ${f.o < 0 ? 'libre' : g.joueurs[f.o].nom}, ${f.t} soldats`);
      const h = `<path d="${ECU}" transform="scale(1.3)" fill="${f.o < 0 ? '#6d6047' : '#10242b'}" stroke="${f.o < 0 ? '#f0e2bd' : '#fff3cf'}" stroke-width="2"/><text y="9">${f.t}</text>`;
      if (p.h !== h) { p.h = h; p.innerHTML = h; if (prec) { p.classList.remove('saute'); void p.getBoundingClientRect(); p.classList.add('saute'); } }
    });
    const F = g.carte.fiefs, trait = (i, cl) => i >= 0 ? `<path class="${cl}" d="${F[i].d}"/>` : '';
    el.querySelector('.lueurs').innerHTML = (actifs || []).filter(i => i !== sel && i !== cible).map(i => trait(i, 'possible')).join('') + trait(sel, 'choisi') + trait(cible, 'vise');
    const l = sel >= 0 && cible >= 0 ? [sel, cible] : lien; el.querySelector('.fleche').innerHTML = l ? fleche(F[l[0]], F[l[1]]) : '';
    prec = g;
  };
}
function fleche(a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, x1 = a.x + ux * 24, y1 = a.y + uy * 24, x2 = b.x - ux * 30, y2 = b.y - uy * 30;
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${x2 - ux * 14 - uy * 11} ${y2 - uy * 14 + ux * 11}L${x2} ${y2}L${x2 - ux * 14 + uy * 11} ${y2 - uy * 14 - ux * 11}"/>`;
}

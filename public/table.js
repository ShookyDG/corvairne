// Le grand écran : carte, seigneurs, chronique et batailles. Sert à la TV et au mode un seul écran.
import * as G from './jeu.js';
import { esc, sonner } from './commun.js';
import { blason, creerCarteVue } from './dessin.js';
export const ETAPES = { recruter: 'place ses renforts', conquerir: 'part en conquête', manoeuvrer: 'manœuvre' };
const POINTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const de = (v, c) => `<svg class="de ${c}" viewBox="0 0 40 40" role="img" aria-label="${v}">${POINTS[v].map(p => `<circle cx="${9 + p % 3 * 11}" cy="${9 + Math.floor(p / 3) * 11}" r="4"/>`).join('')}</svg>`;
const nCartes = p => Array.isArray(p.cartes) ? p.cartes.length : p.cartes, pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
export const listeJoueurs = g => g.joueurs.map((p, k) => { const l = g.fiefs.filter(f => f.o === k); return `<li class="${k === g.tour && g.phase === 'jeu' ? 'actif' : ''} ${p.mort ? 'mort' : ''}" style="--c:${G.MAISONS[p.mai].c}">${blason(p.mai)}<div><b>${esc(p.nom)}</b><small>${p.mort ? 'éliminé' : `${pl(l.reduce((s, f) => s + f.t, 0), 'soldat')} · ${pl(nCartes(p), 'carte')}${p.bot || p.on ? '' : ' · absent'}`}</small></div><strong aria-label="${l.length} fiefs">${l.length}</strong><i style="width:${100 * l.length / g.fiefs.length}%"></i></li>`; }).join('');
export function htmlBataille(g, r) {
  const camp = (k, des, c, p, reste, gagne) => `<div class="camp ${gagne ? 'gagne' : ''}">${k < 0 ? '<b>Armée neutre</b>' : blason(g.joueurs[k].mai) + `<b>${esc(g.joueurs[k].nom)}</b>`}<div class="des">${des.map(v => de(v, c)).join('')}</div><span class="morts">${p ? pl(p, 'soldat') + ' perdu' + (p > 1 ? 's' : '') : 'aucune perte'}</span></div>`;
  return `<h2>${esc(g.carte.fiefs[r.vers].n)} ${r.gagne ? 'est conquis' : r.assaut ? 'résiste' : 'est attaqué'}</h2><div class="camps">${camp(r.k, r.da, 'a', r.pa, r.ta, r.pd >= r.pa)}<span class="contre">contre</span>${camp(r.def, r.dd, '', r.pd, r.td, r.pa >= r.pd)}</div>${r.assaut ? '<small>Dernier lancer et pertes de tout l\'assaut</small>' : ''}`;
}
export function creerTable({ carte, seigneurs, chronique, bandeau, bataille }, opts) {
  const peindre = creerCarteVue(carte, { noms: true, ...opts }); let avant = null, minuteur;
  return (g, choix) => {
    const neuf = avant && g.dernier && avant.dernier?.id !== g.dernier.id;
    peindre(g, choix ?? { trait: neuf ? [g.dernier.de, g.dernier.vers] : null }); seigneurs.innerHTML = listeJoueurs(g);
    chronique.innerHTML = g.journal.slice(-7).reverse().map(j => `<li>${esc(j.t)}</li>`).join('');
    bandeau.innerHTML = g.phase === 'fin' ? `<b>${esc(g.joueurs[g.vainqueur].nom)} règne sur ${G.CARTES[g.monde].lieu}</b>` : `<span>Tour ${g.saison}</span><b>${esc(g.joueurs[g.tour].nom)} ${ETAPES[g.etape]}</b><span>Prochain lot de cartes : ${G.valeurLot(g)} soldats</span>`;
    if (neuf) { bataille.innerHTML = htmlBataille(g, g.dernier); bataille.hidden = false; clearTimeout(minuteur); minuteur = setTimeout(() => bataille.hidden = true, 2600); }
    if (avant !== g) sonner(avant, g); avant = g;
  };
}

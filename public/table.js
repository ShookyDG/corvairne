// Le grand écran : carte, seigneurs, chronique et batailles. Sert à la TV et au mode un seul écran.
import * as G from './jeu.js';
import { esc } from './commun.js';
import { creerEffets } from './effets.js';
import { blason, creerCarteVue } from './dessin.js';
export const ETAPES = { recruter: 'place ses renforts', conquerir: 'part en conquête', manoeuvrer: 'manœuvre' };
const POINTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const POSES = { 1: '0deg,0deg', 2: '0deg,-90deg', 3: '-90deg,0deg', 4: '90deg,0deg', 5: '0deg,90deg', 6: '0deg,180deg' };
const faces = [1, 2, 3, 4, 5, 6].map(v => `<svg class="f${v}" viewBox="0 0 40 40">${POINTS[v].map(p => `<circle cx="${9 + p % 3 * 11}" cy="${9 + Math.floor(p / 3) * 11}" r="4"/>`).join('')}</svg>`).join('');
const de = (v, c, i, issue) => { const [a, b] = POSES[v].split(','); return `<span class="de ${c} ${issue}" role="img" aria-label="${v}"><span class="cube" style="--rx:${a};--ry:${b};--d:${i * 70}ms">${faces}</span></span>`; };
const nCartes = p => Array.isArray(p.cartes) ? p.cartes.length : p.cartes, pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
export const listeJoueurs = g => g.joueurs.map((p, k) => { const l = g.fiefs.filter(f => f.o === k), R = G.royal(g), sol = pl(l.reduce((s, f) => s + f.t, 0), 'soldat'); return `<li class="${k === g.tour && g.phase === 'jeu' ? 'actif' : ''} ${p.mort ? 'mort' : ''}" style="--c:${G.MAISONS[p.mai].c}">${blason(p.mai)}<div><b>${esc(p.nom)}</b><small>${p.mort ? 'éliminé' : `${R ? `${pl(l.length, 'fief')} · ${sol} · ${pl(p.ecus, 'écu')}` : `${sol} · ${pl(nCartes(p), 'carte')}`}${p.bot || p.on ? '' : ' · absent'}`}</small></div><strong aria-label="${R ? pl(p.points, 'point') : pl(l.length, 'fief')}">${R ? p.points + '<small>pts</small>' : l.length}</strong><i style="width:${R ? Math.min(100, 100 * p.points / G.TRONE.points) : 100 * l.length / g.fiefs.length}%"></i></li>`; }).join('');
export function htmlBataille(g, r, fige = false) {
  const n = Math.min(r.da.length, r.dd.length), A = G.plusUn(r.da, r.ba), D = G.plusUn(r.dd, r.bd), issue = (l, m, att) => l.map((v, i) => i >= n ? '' : (att ? v > m[i] : v >= m[i]) ? 'bon' : 'rate');
  const camp = (k, des, c, p, gagne, S, bonus) => `<div class="camp ${gagne ? 'gagne' : ''}">${k === G.MORTS ? '<b>La horde</b>' : k < 0 ? `<b>${r.vers === g.trone ? 'Garde du trône' : 'Armée neutre'}</b>` : blason(g.joueurs[k].mai) + `<b>${esc(g.joueurs[k].nom)}</b>`}<div class="des">${des.map((v, i) => de(v, c, i, S[i])).join('')}${bonus ? '<em class="plus">+1</em>' : ''}</div><span class="morts">${p ? pl(p, 'soldat') + ' perdu' + (p > 1 ? 's' : '') : 'aucune perte'}</span></div>`;
  return `<div class="duel ${fige ? 'fige' : ''}"><h2>${esc(g.carte.fiefs[r.vers].n)} ${r.gagne ? 'est conquis' : r.assaut ? 'résiste' : 'est attaqué'}</h2><div class="camps">${camp(r.k, r.da, 'a', r.pa, r.pd >= r.pa, issue(A, D, true), r.ba)}<span class="contre">contre</span>${camp(r.def, r.dd, '', r.pd, r.pa >= r.pd, issue(D, A, false), r.bd)}</div>${r.leves ? `<small>${pl(r.leves, 'soldat')} ${r.leves > 1 ? 'se relèvent' : 'se relève'} parmi les morts</small>` : ''}${r.assaut ? '<small>Dernier lancer et pertes de tout l\'assaut</small>' : ''}</div>`;
}
export const titreCommun = g => g.commun === 'victoire' ? 'La nuit est vaincue !' : 'Les morts ont gagné';
export function creerTable({ carte, seigneurs, chronique, bandeau, bataille }, opts) {
  const peindre = creerCarteVue(carte, { noms: true, ...opts }), effets = creerEffets(carte, { ambiance: true }), zone = bataille.parentElement; let avant = null, minuteur, retard, mAnnonce;
  const annonce = document.createElement('div'), fin = document.createElement('div'); annonce.className = 'annonce'; fin.className = 'victoire'; annonce.hidden = fin.hidden = true; zone.append(annonce, fin);
  const annoncer = (h, c, d = 1700) => { annonce.innerHTML = h; annonce.style.setProperty('--c', c); annonce.hidden = true; void annonce.offsetWidth; annonce.hidden = false; clearTimeout(mAnnonce); mAnnonce = setTimeout(() => annonce.hidden = true, d); };
  return (g, choix) => {
    const neuf = avant && g.dernier && avant.carte?.id === g.carte.id && avant.dernier?.id !== g.dernier.id, change = avant !== g; clearTimeout(retard);
    const vue = () => peindre(g, choix ?? { trait: neuf ? [g.dernier.de, g.dernier.vers] : null });
    if (avant?.carte?.id !== g.carte.id) vue();
    const d = change ? effets.jouer(avant, g) : 0; if (d) retard = setTimeout(vue, d); else vue();
    seigneurs.innerHTML = listeJoueurs(g);
    chronique.innerHTML = g.journal.slice(-7).reverse().map(j => `<li>${esc(j.t)}</li>`).join('');
    const p = g.joueurs[g.tour], M = q => G.MAISONS[q.mai].c;
    bandeau.innerHTML = g.phase === 'fin' ? `<b>${g.commun ? titreCommun(g) : `${esc(g.joueurs[g.vainqueur].nom)} règne sur ${G.CARTES[g.monde].lieu}`}</b>` : `<span>Tour ${g.saison}${G.nocturne(g) ? `, l'aube viendra entre les tours ${G.NUIT.aube[0] + 1} et ${G.NUIT.aube[1] + 1}` : G.royal(g) ? ` sur ${G.TRONE.tours}` : ''}</span><b>${esc(p.nom)} ${ETAPES[g.etape]}</b><span>${G.royal(g) ? `Trône ${g.fiefs[g.trone].o < 0 ? 'vacant' : 'tenu par ' + esc(g.joueurs[g.fiefs[g.trone].o].nom)}, victoire à ${G.TRONE.points} points` : `Prochain lot de cartes : ${G.valeurLot(g)} soldats`}</span>`;
    if (neuf) { bataille.innerHTML = htmlBataille(g, g.dernier); bataille.classList.toggle('bas', (g.carte.fiefs[g.dernier.vers].y + g.carte.fiefs[g.dernier.de].y) / 2 < 350); bataille.hidden = false; clearTimeout(minuteur); minuteur = setTimeout(() => bataille.hidden = true, 2600); annonce.hidden = true; }
    if (change && g.phase === 'jeu') {
      const mort = avant?.carte?.id === g.carte.id ? g.joueurs.find((q, k) => q.mort && !avant.joueurs[k].mort) : null;
      const nuit = avant?.carte?.id === g.carte.id && g.nuitEvt && avant.nuitEvt?.id !== g.nuitEvt.id && g.presage;
      const evt = avant?.carte?.id === g.carte.id && g.evt && avant.evt?.id !== g.evt.id ? g.evt.l : [], amb = evt.find(o => o.c === 'ambition'), coup = evt.find(o => G.CONSEIL[o.c]), siege = evt.some(o => o.c === 'trone') ? ` et ${G.TRONE.siege} points pour le trône` : '';
      if (amb) { const q = g.joueurs[amb.k]; annoncer(`${blason(q.mai)}<b>${esc(q.nom)} : +${pl(amb.pts, 'point')}</b><span>${esc(amb.t)}</span>`, M(q), 2600); setTimeout(annoncer, 2750, `${blason(p.mai)}<b>${esc(p.nom)}</b><span>${g.renf} renforts${siege}</span>`, M(p)); }
      else if (coup) annoncer(`${blason(p.mai)}<b>${G.CONSEIL[coup.c].n}</b><span>${esc(coup.t)}</span>`, M(p), 1700);
      else if (nuit) { const q = G.PRESAGES[g.presage]; annoncer(`<b>${q.n}</b><span>${q.d}</span>`, '#a6d84a', 2700); setTimeout(annoncer, 2900, `${blason(p.mai)}<b>${esc(p.nom)}</b><span>${g.renf} renforts</span>`, M(p)); }
      else if (mort) setTimeout(() => annoncer(`${blason(mort.mai)}<b>${esc(mort.nom)} est éliminé</b>`, M(mort), 2300), 2600);
      else if (!neuf && (avant?.tour !== g.tour || avant?.carte?.id !== g.carte.id)) setTimeout(annoncer, avant?.carte?.id === g.carte.id && avant.frappe !== g.frappe ? 2700 : 0, `${blason(p.mai)}<b>${esc(p.nom)}</b><span>${g.renf} renforts${siege}</span>`, M(p));
    }
    if (g.phase === 'fin') { const v = g.joueurs[g.vainqueur]; if (fin.hidden) setTimeout(() => { fin.hidden = !avant || avant.phase !== 'fin'; }, neuf ? 1700 : 200); fin.style.setProperty('--c', M(v)); fin.classList.toggle('perdue', g.commun === 'defaite'); fin.innerHTML = `<div class="rayons"></div><svg class="couronne" viewBox="-60 -50 120 90" aria-hidden="true"><path d="M-46 30L-54-22-24 2 0-42 24 2 54-22 46 30Z" fill="#ffc94d" stroke="#6b3f10" stroke-width="4" stroke-linejoin="round"/><path d="M-46 20H46" stroke="#a8651c" stroke-width="4"/><circle cx="0" cy="8" r="6" fill="#d2453a"/><circle cx="-24" cy="12" r="4.500" fill="#3f82d6"/><circle cx="24" cy="12" r="4.500" fill="#3f82d6"/></svg>${g.commun ? '' : blason(v.mai)}<h2>${g.commun ? titreCommun(g) : esc(v.nom)}</h2><p>${esc(g.journal.at(-1).t)}</p>`; } else fin.hidden = true;
    avant = g;
  };
}

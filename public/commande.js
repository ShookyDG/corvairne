// Le panneau de jeu d'un seigneur : sur son téléphone, ou à côté de la carte en mode un seul écran.
import * as G from './jeu.js';
import { esc } from './commun.js';
import { blason, lieu } from './dessin.js';
import { htmlBataille, titreCommun } from './table.js';
import { son } from './son.js';
const SUITE = { recruter: 'Passer aux conquêtes', conquerir: 'Terminer les conquêtes', manoeuvrer: 'Finir sans déplacer' };
const DESSINS = { lance: 'M6 34L30 10M24 6L34 6 34 16 28 14Z', cheval: 'M9 34Q8 18 18 10L17 5 23 9Q32 13 33 24L28 26 22 21Q24 28 26 34Z', tour: 'M9 35V17H6V7H12V11H17V7H23V11H28V7H34V17H31V35H24V26H16V35Z', joker: 'M20 4L25 15 36 16 28 24 30 35 20 29 10 35 12 24 4 16 15 15Z' };
const symbole = s => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${DESSINS[s]}" fill="${s === 'joker' ? '#ffd257' : '#f4e6c3'}" stroke="${s === 'lance' ? '#f4e6c3' : '#14272e'}" stroke-width="${s === 'lance' ? 3 : 1.5}" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;

export function creerCommande({ panneau, envoyer, peindre, local = false }) {
  let g, sel = -1, cible = -1, n = 1, choix = [], secrets = !local, cle = '', occ = false, vu = 0, montre = 0, ordre = null; // ordre = conseiller qui attend qu'on lui montre un fief
  const raz = () => { ordre = null; sel = cible = -1; n = 1; };
  const k = () => g.moi, aMoi = () => g.phase === 'jeu' && g.tour === k(), moi = () => g.joueurs[k()];
  const min = () => g.occ ? 0 : 1, max = () => g.occ ? g.fiefs[g.occ.de].t - 1 : g.etape === 'recruter' ? g.renf : sel >= 0 ? g.fiefs[sel].t - 1 : 0;
  function actifs() {
    if (!aMoi() || g.occ) return null; if (ordre) return G.ciblesConseil(g, k(), ordre); const E = g.etape, voisins = i => E === 'conquerir' ? G.cibles(g, k(), i) : G.relies(g, k(), i);
    if (E !== 'recruter' && sel >= 0) return voisins(sel);
    return g.fiefs.map((_, i) => i).filter(i => g.fiefs[i].o === k() && (E === 'recruter' ? g.renf > 0 : g.fiefs[i].t > 1 && voisins(i).length));
  }
  function clic(i) {
    if (!g || !aMoi() || g.occ) return; son('clic');
    if (ordre) { const c = ordre, ok = actifs().includes(i); raz(); if (ok) return envoyer({ t: 'conseil', c, f: i }); return dessiner(); }
    if (i < 0) raz();
    else if (g.etape === 'recruter') { sel = g.fiefs[i].o === k() ? i : -1; n = max(); }
    else if (sel >= 0 && actifs().includes(i)) { cible = i; n = max(); }
    else { raz(); if (g.fiefs[i].o === k() && g.fiefs[i].t > 1) sel = i; }
    dessiner();
  }
  const nom = i => esc(g.carte.fiefs[i].n), fiche = i => `<b>${nom(i)}</b> <span class="doux">${pl(g.fiefs[i].t, 'soldat')}${g.feu.includes(i) ? ', menacé par le volcan' : ''}${g.carte.fiefs[i].port ? ', port' : ''}${g.lieux[i] ? ', ' + G.LIEUX[g.lieux[i]].n : ''}</span>`;
  const pas = () => `<div class="pas"><button data-n="-1" aria-label="Un de moins">−</button><output>${n}</output><button data-n="1" aria-label="Un de plus">+</button><button data-n="999">Tout</button></div>`;
  function action() {
    if (g.phase === 'fin') return `<h2>${g.commun ? titreCommun(g) : (g.vainqueur === k() ? 'Tu règnes' : esc(g.joueurs[g.vainqueur].nom) + ' règne') + ` sur ${G.CARTES[g.monde].lieu} !`}</h2><p>${esc(g.journal.at(-1).t)}</p><button class="fort" data-env="rejouer">Nouvelle partie</button>`;
    if (moi().mort) return '<h2>Tu es éliminé</h2><p class="doux">Tu peux suivre la fin de la partie sur le grand écran.</p>';
    if (g.tour !== k()) { const q = g.joueurs[g.tour]; return `<h2>Au tour de ${esc(q.nom)}</h2>${!q.on && !G.automatique(q) ? '<p>Ce seigneur est absent.</p><button data-env="remplacer">Laisser un régent jouer pour lui</button>' : '<p class="doux">Prépare ton prochain coup.</p>'}`; }
    if (g.occ) return `<h2>${nom(g.occ.vers)} est à toi !</h2><p>${pl(g.fiefs[g.occ.vers].t, 'soldat')} déjà sur place. Combien d'autres quittent ${nom(g.occ.de)} ?</p>${pas()}<button class="fort" data-occuper>${n ? 'En envoyer ' + n : 'Ne rien ajouter'}</button>`;
    if (ordre) return `<h2>${G.CONSEIL[ordre].n}</h2><p>${G.CONSEIL[ordre].cible}</p><button data-annuler>Annuler</button>`;
    if (g.etape === 'recruter') {
      const trop = moi().cartes.length >= G.REGLAGES.cartesMax;
      return `<h2>${g.renf ? pl(g.renf, 'renfort') + ' à placer' : 'Renforts placés'}</h2>${trop ? '<p>Tu as trop de cartes : échange un lot de trois avant de continuer.</p>' : ''}${!g.renf ? '' : sel < 0 ? '<p>Touche un de tes fiefs.</p>' : `<p>${fiche(sel)}</p>${pas()}<button class="fort" data-recruter>Placer ${pl(n, 'soldat')}</button>`}${g.renf || trop ? '' : `<button class="fort" data-env="suite">${SUITE.recruter}</button>`}`;
    }
    let h = `<h2>${g.etape === 'conquerir' ? 'Conquérir' : 'Manœuvrer'}</h2>`;
    if (g.etape === 'conquerir') {
      const r = g.dernier; if (r && r.id > vu && r.k === k()) h += `<div>${htmlBataille(g, r, r.id === montre)}</div>`, montre = r.id;
      if (sel < 0) h += '<p>Touche le fief d\'où partent tes soldats.</p>'; else if (cible < 0) h += `<p>${fiche(sel)}</p><p>Touche maintenant le fief à attaquer.</p>`;
      else { const a = g.fiefs[sel].t - 1, c = Math.round(G.chanceContre(g, a, cible) * 100); h += `<p>${fiche(sel)} contre ${fiche(cible)}</p><p class="chance"><span class="barre"><i style="width:${c}%"></i></span><b>${c} %</b> de le prendre</p><div class="trois">${[1, 2, 3].map(d => `<button class="attaque" data-des="${d}" ${a < d ? 'disabled' : ''}>${pl(d, 'dé')}</button>`).join('')}</div><button class="attaque" data-assaut>Assaut jusqu'au bout</button>`; }
    } else if (sel < 0) h += '<p>Un seul déplacement entre fiefs reliés, puis ton tour se termine. Touche le fief de départ.</p>'; else if (cible < 0) h += `<p>${fiche(sel)}</p><p>Touche maintenant le fief d'arrivée.</p>`;
    else h += `<p>${nom(sel)} vers ${nom(cible)}</p>${pas()}<button class="fort" data-manoeuvrer>Déplacer et finir mon tour</button>`;
    return h + `<button data-env="suite">${SUITE[g.etape]}</button>`;
  }
  function coffret() {
    const p = moi(); if (g.phase === 'fin' || p.mort) return '';
    if (!secrets) return `<button data-secrets>Voir ${p.mission ? 'ma mission et ' : G.royal(g) ? 'mes ambitions et ' : ''}mes cartes</button><p class="doux">Les autres joueurs détournent le regard.</p>`;
    let h = ''; if (p.mission) { const [a, b] = G.progresMission(g, k(), p.mission); h += `<h3>Ma mission <small>${Math.min(a, b)}/${b}</small></h3><p class="mission">${esc(G.texteMission(g, k(), p.mission))}</p>`; }
    if (G.royal(g)) h += `<h3>Mes ambitions <small>une seule récompensée par tour</small></h3><ul class="ambitions">${p.buts.map((a, i) => { const [f, v] = G.progresAmbition(g, k(), a); return `<li class="${f >= v ? 'faite' : ''}"><b class="pts">+${G.AMBITIONS[a.t].pts}</b><div><span>${esc(G.texteAmbition(g, a))}</span><small>${f >= v ? 'Réussie, comptée à la fin de ton tour' : `${f} sur ${v}`}</small><span class="barre"><i style="width:${Math.min(100, 100 * f / v)}%"></i></span></div>${aMoi() && !g.occ && !g.change && p.ecus >= G.TRONE.changer && f < v ? `<button data-changer="${i}">Changer<small>${G.TRONE.changer} écus</small></button>` : ''}</li>`; }).join('')}</ul>`;
    const peut = aMoi() && !g.occ && G.echangePermis(g), lot = choix.map(i => p.cartes[i]);
    h += `<h3>Mes cartes <small>une par tour avec conquête</small></h3>${p.cartes.length ? `<div class="cartes">${p.cartes.map((c, i) => `<button data-carte="${i}" ${peut ? '' : 'disabled'} class="${choix.includes(i) ? 'actif' : ''}">${symbole(c.s)}<b>${G.SYMBOLES[c.s]}</b>${c.f >= 0 ? `<small>${nom(c.f)}</small>` : ''}</button>`).join('')}</div>` : '<p class="doux">Aucune pour le moment.</p>'}`;
    if (peut && p.cartes.length > 2) h += `<button class="${G.lotValide(lot) ? 'fort' : ''}" data-echanger ${G.lotValide(lot) ? '' : 'disabled'}>Échanger contre ${G.valeurLot(g)} soldats</button><p class="doux">Choisis trois symboles identiques, ou trois différents.</p>`;
    return h + (local ? '<button data-secrets>Cacher</button>' : '');
  }
  function nuit() { // ce que la horde prépare
    if (!G.nocturne(g) || g.phase !== 'jeu' || moi().mort) return ''; const m = G.menaces(g, k()), q = g.presage && G.PRESAGES[g.presage];
    return `<section class="panneau nuit"><h3>${m.length ? 'La horde marche sur toi' : 'Aucune horde ne te vise'}</h3>${m.length ? `<ul>${m.map(v => `<li><b>${nom(v.vers)}</b> tenu par ${pl(g.fiefs[v.vers].t, 'soldat')}<span>${pl(v.n, 'mort')}</span></li>`).join('')}</ul>` : ''}${q ? `<p class="doux">Présage du tour : <b>${q.n}</b>. ${q.d}</p>` : ''}${g.but === 'veillee' ? '<p class="doux">Vous gagnez ou perdez ensemble : tu ne peux pas attaquer les autres seigneurs.</p>' : ''}</section>`;
  }
  function cour() {
    if (!G.royal(g) || g.phase !== 'jeu' || moi().mort) return ''; const p = moi();
    return `<section class="panneau cour"><div class="bourse"><span>${lieu('trone')}<b>${p.points}</b> sur ${G.TRONE.points} points</span><span>${lieu('marche')}<b>${p.ecus}</b> écus, +${G.revenu(g, k())} par tour</span></div><div class="conseil">${Object.entries(G.CONSEIL).map(([c, q]) => `<button data-conseil="${c}" class="${ordre === c ? 'actif' : ''}" ${G.conseilPret(g, k(), c) && (!q.cible || G.ciblesConseil(g, k(), c).length) ? '' : 'disabled'}><b>${q.n}</b><small>${q.d}</small><em>${aMoi() && g.conseils.includes(c) ? 'déjà agi' : q.prix + ' écus'}</em></button>`).join('')}</div>${aMoi() && g.marechal ? '<p class="doux">Le maréchal mène tes attaques : +1 à ton meilleur dé jusqu\'à la fin du tour.</p>' : ''}</section>`;
  }
  function dessiner() {
    const p = moi(); n = Math.max(min(), Math.min(n, max()));
    panneau.innerHTML = `<header class="moi" style="--c:${G.MAISONS[p.mai].c}">${blason(p.mai)}<b>${esc(p.nom)}</b><span><strong>${g.fiefs.filter(f => f.o === k()).length}</strong> fief${g.fiefs.filter(f => f.o === k()).length > 1 ? 's' : ''}</span></header><section class="panneau action">${action()}</section>${nuit()}${cour()}${coffret() ? `<section class="panneau coffret">${coffret()}</section>` : ''}`;
    peindre(g, g.occ && aMoi() ? { sel: g.occ.de, cible: g.occ.vers } : { sel, cible, actifs: actifs() });
  }
  panneau.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; son(d.carte ? 'choix' : 'clic');
    if (d.n) { n = Math.max(min(), Math.min(max(), n + +d.n)); return dessiner(); }
    if ('secrets' in d) { secrets = !secrets; choix = []; return dessiner(); }
    if (d.carte) { const i = +d.carte; choix = choix.includes(i) ? choix.filter(x => x !== i) : [...choix, i].slice(-3); return dessiner(); }
    if ('echanger' in d) { const c = choix; choix = []; return envoyer({ t: 'echanger', c }); }
    if ('annuler' in d) { raz(); return dessiner(); } if (d.changer) return envoyer({ t: 'changer', i: +d.changer });
    if (d.conseil) { const c = d.conseil; if (!G.CONSEIL[c].cible) return envoyer({ t: 'conseil', c }); const memo = ordre === c; raz(); if (!memo) { ordre = c; if (!local) scrollTo({ top: 0, behavior: 'smooth' }); } return dessiner(); }
    if (d.env) return envoyer({ t: d.env }); if ('occuper' in d) return envoyer({ t: 'occuper', n });
    if ('recruter' in d) return envoyer({ t: 'recruter', f: sel, n }); if ('manoeuvrer' in d) return envoyer({ t: 'manoeuvrer', de: sel, vers: cible, n });
    if (d.des || 'assaut' in d) envoyer({ t: 'attaquer', de: sel, vers: cible, des: +d.des || Math.min(3, g.fiefs[sel].t - 1), assaut: 'assaut' in d });
  });
  return { clic, maj(v) {
    g = v; const c = [g.phase, g.tour, g.etape, g.moi].join();
    if (c !== cle) { raz(); choix = []; vu = g.dernier?.id ?? 0; if (local && cle.split(',')[3] !== c.split(',')[3]) secrets = false; cle = c; }
    if (g.occ && !occ) n = max(); if (occ && !g.occ && aMoi() && g.etape === 'conquerir') { raz(); const i = g.dernier.vers; if (g.fiefs[i].t > 1 && G.cibles(g, k(), i).length) sel = i; } occ = !!g.occ;
    if (sel >= 0 && !g.occ && (g.fiefs[sel].o !== k() || (g.etape !== 'recruter' && g.fiefs[sel].t < 2) || (g.etape === 'recruter' && !g.renf))) raz();
    if (cible >= 0 && g.etape === 'conquerir' && !G.cibles(g, k(), sel).includes(cible)) cible = -1;
    dessiner();
  } };
}
export const REGLES = `<details class="panneau"><summary>Comment jouer</summary><p>Accomplis ta <b>mission secrète</b>, ou conquiers toute l'île, selon le mode choisi.</p><ol><li><b>Renforts.</b> Tu reçois un soldat pour 3 fiefs (3 au minimum), plus le bonus de chaque royaume tenu en entier. Trois cartes assorties en donnent davantage, de plus en plus au fil des échanges.</li><li><b>Conquêtes.</b> Attaque les fiefs voisins, autant de fois que tu veux. L'attaquant lance jusqu'à 3 dés, le défenseur jusqu'à 2. On compare les plus forts deux à deux : le plus faible perd un soldat, et l'égalité profite au défenseur.</li><li><b>Manœuvre.</b> Un seul déplacement entre deux fiefs reliés.</li></ol><p>Un soldat doit toujours rester sur chaque fief. Prendre au moins un fief dans ton tour rapporte une carte. Éliminer un seigneur te donne les siennes. À 5 cartes, l'échange est obligatoire.</p><p><b>La Nuit des Morts :</b> à chaque tour de table, des morts sortent des cimetières et les hordes attaquent. Les flèches vertes montrent leur prochaine marche. Un soldat tombé face aux morts se relève une fois sur deux chez eux. Garde un cimetière deux tours de table de suite pour le purifier et gagner 3 soldats. À l'aube, celui qui tient le plus de fiefs gagne.</p><p><b>La Veillée commune :</b> même nuit, mais tous ensemble. Tenez jusqu'à l'aube. Si les morts occupent la moitié de la carte, tout le monde perd.</p><p><b>Le Trône Vacant :</b> le premier à ${G.TRONE.points} points gagne, sinon le meneur après ${G.TRONE.tours} tours. Tu as deux <b>ambitions secrètes</b> : à la fin de ton tour, la meilleure des ambitions réussies te donne ses points, puis une nouvelle la remplace. Tenir <b>le trône</b> au début de ton tour rapporte ${G.TRONE.siege} points. Chaque tour, tu reçois ${G.TRONE.revenu} écus, plus ${G.TRONE.marche} par marché tenu. Ils paient tes <b>conseillers</b>, chacun une fois par tour. Un château ou le trône ajoute 1 au meilleur dé du défenseur.</p><p><b>Archipel des Tempêtes :</b> une route marquée d'un éclair est fermée jusqu'au prochain tour de table. <b>Les Deux Rivages :</b> les fiefs marqués d'une ancre sont des ports, et chaque port est voisin de tous les autres. <b>Vieille-Rive :</b> on ne traverse le fleuve que par les ponts. La crue en noie 2, qui changent à chaque tour de table. <b>Terres de Braise :</b> un fief marqué d'une flamme perdra la moitié de ses soldats au début du prochain tour de table.</p></details>`;

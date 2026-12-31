// Les règles des Bannières de Corvaine. Ce fichier tourne sur le serveur ET dans le navigateur (mode un seul écran).
import { creerCarte, melanger, CARTES } from './carte.js';
export { CARTES };
export const VERSION = 5;
export const REGLAGES = {
  joueursMax: 6,
  soldats: { 2: 40, 3: 35, 4: 30, 5: 25, 6: 20 }, // armée de départ de chaque seigneur
  lots: [4, 6, 8, 10, 12, 15],                    // valeur des échanges successifs, puis +5 à chaque fois
  tempetes: 4, eruptions: 3, crue: 2,             // particularités des cartes Archipel, Braise et Vieille-Rive
  cartesMax: 5,                                   // à partir de 5 cartes, l'échange est obligatoire
};
// La Nuit des Morts : réglages du mode, en version « chacun pour soi » (nuit) ou « tous ensemble » (veillee).
export const NUIT = {
  cimetieres: 4, infestes: 4, aube: [9, 12], releve: .5, submerge: .5,
  force: { nuit: [1, .3], veillee: [1, .65] }, // morts levés par cimetière : au départ, puis ajout à chaque tour
};
const levee = g => { const [a, b] = NUIT.force[g.but]; return Math.round(a + b * g.saison); };
export const MORTS = -2; // propriétaire des fiefs tenus par les morts
export const nocturne = g => g.but === 'nuit' || g.but === 'veillee';
export const PRESAGES = {
  brume: { n: 'Brume épaisse', d: 'Les hordes s\'égarent et n\'avancent pas ce tour.' },
  glas: { n: 'Le glas', d: 'Chaque cimetière libère deux morts de plus.' },
  refuge: { n: 'Les réfugiés', d: 'Chaque seigneur reçoit 2 renforts de plus.' },
  sang: { n: 'Lune de sang', d: 'Ce tour, tous les soldats tombés face aux morts se relèvent.' },
  feux: { n: 'Grands feux', d: 'Les morts ne lancent qu\'un seul dé quand ils attaquent.' },
  fosse: { n: 'Fosse oubliée', d: 'Des morts surgissent dans deux fiefs au hasard.' },
};
// Le Trône Vacant : réglages du mode. Le premier à `points` gagne, sinon le meneur après `tours` tours de table.
export const TRONE = { points: 12, tours: 15, garde: 7, ecus: 3, revenu: 2, marche: 2, ambitions: 2, changer: 2, siege: 2, retard: 4 }; // siege = points du trône à chaque tour, retard = écus de départ en plus selon l'ordre de jeu
export const royal = g => g.but === 'trone';
export const LIEUX = { trone: { n: 'le trône', d: `+1 au meilleur dé en défense, ${TRONE.siege} points au début de ton tour` }, chateau: { n: 'château', d: '+1 au meilleur dé en défense' }, marche: { n: 'marché', d: `${TRONE.marche} écus par tour` } };
export const CONSEIL = {
  intendante: { n: 'L\'intendante', prix: 3, d: '3 renforts de plus', quand: ['recruter'] },
  marechal: { n: 'Le maréchal', prix: 4, d: '+1 à ton meilleur dé d\'attaque, tout le tour', quand: ['recruter', 'conquerir'] },
  espionne: { n: 'L\'espionne', prix: 2, d: '3 soldats désertent un fief voisin', quand: ['recruter', 'conquerir'], cible: 'Touche le fief ennemi, voisin d\'un des tiens, que l\'espionne va infiltrer.' },
  batisseur: { n: 'Le bâtisseur', prix: 8, d: 'Un château sur un de tes fiefs', quand: ['recruter', 'conquerir', 'manoeuvrer'], cible: 'Touche le fief où bâtir un château.' },
};
const lieuxDe = (g, k, ...t) => mes(g, k).filter(i => t.includes(g.lieux[i])).length, part = g => Math.round(g.fiefs.length * Math.min(.45, 1.35 / g.joueurs.length));
// Les ambitions : pts = points gagnés, t = texte, p = progression [fait, voulu]. « Ce tour » se lit dans g.prises.
export const AMBITIONS = {
  elan: { pts: 1, t: () => 'Prendre 3 fiefs ce tour', p: g => [g.prises.length, 3] },
  deferlante: { pts: 2, t: () => 'Prendre 5 fiefs ce tour', p: g => [g.prises.length, 5] },
  siege: { pts: 2, t: () => 'Prendre un château ou le trône ce tour', p: g => [g.prises.filter(x => ['chateau', 'trone'].includes(x.l)).length, 1] },
  foire: { pts: 1, t: () => 'Prendre un marché ce tour', p: g => [g.prises.filter(x => x.l === 'marche').length, 1] },
  negoce: { pts: 2, t: () => 'Tenir 3 marchés', p: (g, k) => [lieuxDe(g, k, 'marche'), 3] },
  remparts: { pts: 2, t: () => 'Tenir 3 châteaux, trône compris', p: (g, k) => [lieuxDe(g, k, 'chateau', 'trone'), 3] },
  royaume: { pts: 3, t: (g, a) => `Tenir en entier ${g.carte.royaumes[a.r]}`, p: (g, k, a) => { const l = duRoyaume(g, a.r); return [l.filter(i => g.fiefs[i].o === k).length, l.length]; } },
  etendue: { pts: 2, t: g => `Tenir ${part(g)} fiefs`, p: (g, k) => [mes(g, k).length, part(g)] },
  tresor: { pts: 1, t: () => 'Finir ton tour avec 12 écus', p: (g, k) => [g.joueurs[k].ecus, 12] },
  ost: { pts: 1, t: () => 'Réunir 12 soldats sur un fief', p: (g, k) => [Math.max(0, ...mes(g, k).map(i => g.fiefs[i].t)), 12] },
  rivalite: { pts: 1, t: (g, a) => `Prendre 2 fiefs à la ${MAISONS[g.joueurs[a.j].mai].n} ce tour`, p: (g, k, a) => [g.joueurs[a.j].mort ? 2 : g.prises.filter(x => x.def === a.j).length, 2] },
};
export const MODES = { missions: { n: 'Missions secrètes', d: 'Le premier qui accomplit la sienne' }, total: { n: 'Conquête totale', d: 'Le dernier seigneur debout' }, nuit: { n: 'La Nuit des Morts', d: 'Survivre aux hordes, chacun pour soi' }, veillee: { n: 'La Veillée commune', d: 'Tous ensemble contre les morts' }, trone: { n: 'Le Trône Vacant', d: 'Or, conseillers et ambitions secrètes : premier à 12 points' } };
export const MAISONS = [
  { n: 'Maison Garance', c: '#d2453a', e: 'tour' }, { n: 'Maison Outremer', c: '#3f82d6', e: 'poisson' },
  { n: 'Maison Sauge', c: '#3f9c5f', e: 'feuille' }, { n: 'Maison Safran', c: '#e3a92b', e: 'soleil' },
  { n: 'Maison Prune', c: '#9a5bc4', e: 'lune' }, { n: 'Maison Givre', c: '#a9c4cf', e: 'etoile' },
];
export const SYMBOLES = { lance: 'Lance', cheval: 'Cheval', tour: 'Tour', joker: 'Joker' };
// Voisins d'un fief, sans les routes maritimes fermées par la tempête.
export const voisins = (g, i) => g.fermees.length ? g.carte.fiefs[i].v.filter(j => !g.fermees.some(r => { const [a, b] = g.carte.routes[r]; return (a === i && b === j) || (a === j && b === i); })) : g.carte.fiefs[i].v;
const mes = (g, k) => g.fiefs.map((f, i) => i).filter(i => g.fiefs[i].o === k);
const duRoyaume = (g, r) => g.carte.fiefs.map((c, i) => i).filter(i => g.carte.fiefs[i].r === r);
export const royaumeTenu = (g, k, r) => duRoyaume(g, r).every(i => g.fiefs[i].o === k);
// Un royaume rapporte d'autant plus qu'il est grand et difficile à garder.
export const bonusRoyaume = (g, r) => { const l = duRoyaume(g, r); return Math.max(2, Math.round((l.length + l.filter(i => g.carte.fiefs[i].v.some(j => g.carte.fiefs[j].r !== r)).length) / 2.6)); };
export const renforts = (g, k) => Math.max(3, Math.floor(mes(g, k).length / 3)) + g.carte.royaumes.reduce((s, _, r) => s + (royaumeTenu(g, k, r) ? bonusRoyaume(g, r) : 0), 0);

// ---------- Missions secrètes ----------
const GRAND = g => Math.round(g.fiefs.length * .57), SOLIDE = g => Math.round(g.fiefs.length * .43);
function creerMissions(g, k) {
  const m = [{ t: 'fiefs' }, { t: 'solide' }];
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) { const n = duRoyaume(g, a).length + duRoyaume(g, b).length; if (n >= g.fiefs.length * .29 && n <= g.fiefs.length * .42) m.push({ t: 'royaumes', a, b }); }
  if (g.joueurs.length > 2) g.joueurs.forEach((_, j) => { if (j !== k) m.push({ t: 'maison', j }); });
  return m;
}
const perdue = (g, k, m) => m.t === 'maison' && g.joueurs[m.j].mort && g.joueurs[m.j].par !== k; // la cible est tombée par la main d'un autre
export function texteMission(g, k, m) {
  if (m.t === 'fiefs' || perdue(g, k, m)) return `Tenir ${GRAND(g)} fiefs`;
  if (m.t === 'solide') return `Tenir ${SOLIDE(g)} fiefs avec au moins 2 soldats sur chacun`;
  if (m.t === 'royaumes') return `Tenir en entier ${g.carte.royaumes[m.a]} et ${g.carte.royaumes[m.b]}`;
  return `Prendre toi-même le dernier fief de la ${MAISONS[g.joueurs[m.j].mai].n}`;
}
export function progresMission(g, k, m) {
  const l = mes(g, k);
  if (m.t === 'fiefs' || perdue(g, k, m)) return [l.length, GRAND(g)];
  if (m.t === 'solide') return [l.filter(i => g.fiefs[i].t >= 2).length, SOLIDE(g)];
  if (m.t === 'royaumes') { const c = [...duRoyaume(g, m.a), ...duRoyaume(g, m.b)]; return [c.filter(i => g.fiefs[i].o === k).length, c.length]; }
  return [g.joueurs[m.j].mort ? 1 : 0, 1];
}

// ---------- Création ----------
export const nouvellePartie = () => ({ v: VERSION, phase: 'salon', but: 'missions', monde: null, joueurs: [], journal: [], n: 0 });
const NOMS_BOT = ['Aldebert', 'Isaure', 'Gondran', 'Mahaut', 'Thibald', 'Ermeline'];
export function nouveauJoueur(g, { jeton = '', nom, bot = false, mai }) {
  const libre = MAISONS.map((_, i) => i).filter(i => !g.joueurs.some(p => p.mai === i));
  g.joueurs.push({ jeton, bot, on: true, auto: false, mai: libre.includes(mai) ? mai : libre[0], nom: nom || NOMS_BOT.find(n => !g.joueurs.some(q => q.nom === n)), cartes: [], mission: null, mort: false, par: -1 });
  return g.joueurs.length - 1;
}
export function lancer(g, graine = Math.floor(Math.random() * 2 ** 31)) {
  const nj = g.joueurs.length; if (nj < 2) return 'Il faut au moins deux seigneurs : ajoute un adversaire';
  if (!CARTES[g.monde]) return 'Choisis d\'abord une carte';
  const nuit = nocturne(g), cour = royal(g), carte = creerCarte(g.monde, graine), camps = nuit ? g.joueurs.map((_, k) => k) : nj === 2 ? [0, 1, -1] : g.joueurs.map((_, k) => k); // à deux, une armée neutre occupe un tiers de l'île
  Object.assign(g, { phase: 'jeu', carte, saison: 1, etape: 'recruter', occ: null, dernier: null, journal: [], vainqueur: -1, lots: 0, renf: 0, conquis: false, force: false, defausse: [], fermees: [], feu: [], tombes: [], vagues: [], tenue: {}, presage: null, nuitEvt: null, commun: null, lieux: {}, trone: -1, evt: null, prises: [], conseils: [], marechal: false, change: false, aube: nuit ? NUIT.aube[0] + Math.floor(Math.random() * (NUIT.aube[1] - NUIT.aube[0] + 1)) : 0 });
  g.fiefs = carte.fiefs.map(() => ({ o: -1, t: 1 }));
  if (nuit) { // un cimetière dans quatre royaumes différents, et quelques fiefs déjà perdus
    for (const r of melanger(carte.royaumes.map((_, r) => r)).slice(0, NUIT.cimetieres)) { const i = melanger(duRoyaume(g, r))[0]; g.tombes.push(i); g.fiefs[i] = { o: MORTS, t: 4 }; }
    for (const i of melanger(g.fiefs.map((_, i) => i).filter(i => g.fiefs[i].o !== MORTS)).slice(0, NUIT.infestes)) g.fiefs[i] = { o: MORTS, t: 2 };
  }
  if (cour) { // le trône au cœur de la carte, puis un château et un marché par royaume
    const V = carte.fiefs, loin = i => Math.hypot(V[i].x - 500, V[i].y - 350); g.trone = V.map((_, i) => i).sort((a, b) => V[b].v.length - V[a].v.length || loin(a) - loin(b)).slice(0, 3).sort((a, b) => loin(a) - loin(b))[0];
    g.lieux[g.trone] = 'trone'; carte.royaumes.forEach((_, r) => { const [a, b] = melanger(duRoyaume(g, r).filter(i => i !== g.trone)); if (r !== V[g.trone].r) g.lieux[a] = 'chateau'; g.lieux[b] = 'marche'; });
  }
  melanger(g.fiefs.map((_, i) => i).filter(i => g.fiefs[i].o !== MORTS && i !== g.trone)).forEach((i, n) => g.fiefs[i].o = camps[n % camps.length]);
  for (const c of camps) { const l = mes(g, c); for (let n = REGLAGES.soldats[nj] - l.length; n > 0; n--) g.fiefs[l[Math.floor(Math.random() * l.length)]].t++; }
  if (cour) g.fiefs[g.trone] = { o: -1, t: TRONE.garde };
  g.paquet = melanger([...g.fiefs.map((_, f) => ({ f, s: ['lance', 'cheval', 'tour'][f % 3] })), { f: -1, s: 'joker' }, { f: -1, s: 'joker' }]);
  g.joueurs.forEach((p, k) => Object.assign(p, { cartes: [], mort: false, par: -1, auto: false, mission: g.but === 'missions' ? melanger(creerMissions(g, k).filter(m => { const [a, b] = progresMission(g, k, m); return a < b; }))[0] : null }));
  g.joueurs.forEach((p, k) => { Object.assign(p, { points: 0, ecus: cour ? TRONE.ecus : 0, buts: [] }); while (cour && p.buts.length < TRONE.ambitions) p.buts.push(tirerAmbition(g, k)); });
  g.tour = Math.floor(Math.random() * nj); g.premier = g.tour; if (cour) g.joueurs.forEach((p, k) => p.ecus += TRONE.retard * ((k - g.tour + nj) % nj)); particularite(g); debutTour(g); return null;
}
function dire(g, t, k = -1) { g.journal.push({ id: ++g.n, t, k }); if (g.journal.length > 30) g.journal.shift(); }
// À chaque tour de table : les tempêtes changent de place, ou le volcan frappe puis menace ailleurs.
function particularite(g) {
  if (nocturne(g)) tourDeNuit(g); if (g.phase !== 'jeu') return;
  if (g.monde === 'archipel') { g.fermees = melanger(g.carte.routes.map((_, i) => i)).slice(0, REGLAGES.tempetes); dire(g, `Les tempêtes ferment ${REGLAGES.tempetes} routes maritimes`); }
  if (g.monde === 'rive') { g.fermees = melanger(g.carte.routes.map((_, i) => i)).slice(0, REGLAGES.crue); dire(g, `La crue noie ${REGLAGES.crue} ponts`); }
  if (g.monde === 'braise') {
    const morts = g.feu.reduce((s, i) => { const p = Math.floor(g.fiefs[i].t / 2); g.fiefs[i].t -= p; return s + p; }, 0);
    if (g.feu.length) { g.frappe = (g.frappe || 0) + 1; dire(g, `Le volcan frappe : ${morts} soldat${morts > 1 ? 's' : ''} perdu${morts > 1 ? 's' : ''}`); }
    g.feu = melanger(g.fiefs.map((_, i) => i)).slice(0, REGLAGES.eruptions); dire(g, `Le volcan menace ${g.feu.map(i => g.carte.fiefs[i].n).join(', ')}`);
  }
}
// ---------- La Nuit des Morts ----------
function eliminer(g, k) { const q = g.joueurs[k]; if (q.mort || mes(g, k).length) return; q.mort = true; q.par = -1; g.defausse.push(...q.cartes); q.cartes = []; dire(g, `${q.nom} est emporté par les morts`, k); }
// La horde de n morts attaque un fief : deux dés contre deux, une égalité profite aux vivants.
function assautMort(g, vers, n, de = -1) {
  const D = g.fiefs[vers], def = D.o, r = { de, vers, def, n, pa: 0, pd: 0 }, face = g.presage === 'feux' ? 1 : 2;
  while (n > 0 && D.t > 0) { const [pa, pd] = comparer(jeter(Math.min(face, n)), jeter(Math.min(2, D.t))); n -= pa; D.t -= pd; r.pa += pa; r.pd += pd; }
  r.gagne = D.t === 0; if (r.gagne) { const leves = releves(g, r.pd); D.o = MORTS; D.t = n + leves; r.leves = leves; if (def >= 0) { dire(g, `${g.carte.fiefs[vers].n} tombe aux mains des morts`, def); eliminer(g, def); } } r.reste = D.t; return r;
}
const releves = (g, n) => g.presage === 'sang' ? n : Array.from({ length: n }, () => Math.random() < NUIT.releve ? 1 : 0).reduce((a, b) => a + b, 0);
function tourDeNuit(g) {
  const F = g.fiefs, evt = { id: 0, l: [], leves: [], pures: [] }, vifs = () => g.joueurs.filter(p => !p.mort).length;
  if (g.saison > 1) {
    if (g.saison > g.aube) return aube(g);
    g.presage = melanger(Object.keys(PRESAGES))[0]; dire(g, `Présage : ${PRESAGES[g.presage].n}`);
    if (g.presage !== 'brume') for (const { de, vers } of g.vagues) { const A = F[de]; if (A.o !== MORTS || A.t < 2) continue; const n = A.t - 1; if (F[vers].o === MORTS) { A.t = 1; F[vers].t += n; continue; } A.t = 1; const r = assautMort(g, vers, n, de); evt.l.push(r); }
    for (const i of [...g.tombes]) { // un cimetière gardé deux tours de table de suite par les vivants est purifié
      const o = F[i].o; if (o < 0) { delete g.tenue[i]; continue; } const t = g.tenue[i], n = t && (t.k === o || g.but === 'veillee') ? t.n + 1 : 1; g.tenue[i] = { k: o, n };
      if (n >= 2) { g.tombes = g.tombes.filter(x => x !== i); F[i].t += 3; evt.pures.push(i); dire(g, `${g.joueurs[o].nom} purifie le cimetière de ${g.carte.fiefs[i].n}`, o); }
    }
    const leve = (i, n) => { evt.leves.push(i); if (F[i].o === MORTS) F[i].t += n; else evt.l.push(assautMort(g, i, n)); }, force = levee(g) + (g.presage === 'glas' ? 2 : 0);
    for (const i of g.tombes) leve(i, force); for (const i of melanger(F.map((_, i) => i).filter(i => !g.tombes.includes(i))).slice(0, (g.saison > 3 ? 1 : 0) + (g.but === 'veillee' ? Math.floor(g.joueurs.length / 3) : 0) + (g.presage === 'fosse' ? 2 : 0))) leve(i, force + 1);
  }
  const perdus = evt.l.filter(r => r.gagne).length; if (g.saison > 1) dire(g, perdus ? `La horde prend ${perdus} fief${perdus > 1 ? 's' : ''}` : 'Les vivants tiennent bon');
  // Les hordes annoncent leur prochaine marche, vers le voisin le plus faible.
  g.vagues = F.map((f, i) => i).filter(i => F[i].o === MORTS && F[i].t >= 3).sort((a, b) => F[b].t - F[a].t).flatMap(de => { const c = voisins(g, de), v = c.filter(j => F[j].o !== MORTS).sort((a, b) => F[a].t - F[b].t || Math.random() - .5)[0]; return v === undefined ? [] : [{ de, vers: v }]; }).slice(0, 4 + Math.floor(g.saison / 3) + (g.but === 'veillee' ? g.joueurs.length : 0));
  // En veillée, la nuit rouvre un cimetière quand il en manque.
  if (g.but === 'veillee' && g.saison > 1 && g.tombes.length < NUIT.cimetieres) { const i = melanger(F.map((_, i) => i).filter(i => F[i].o === MORTS && !g.tombes.includes(i)))[0]; if (i !== undefined) { g.tombes.push(i); delete g.tenue[i]; dire(g, `Un cimetière s'ouvre à ${g.carte.fiefs[i].n}`); } }
  evt.id = ++g.n; g.nuitEvt = evt; if (!vifs()) finDeNuit(g, false, 'Les morts ont emporté tous les seigneurs');
}
function finDeNuit(g, gagne, t) { g.commun = gagne ? 'victoire' : 'defaite'; finir(g, Math.max(0, g.joueurs.findIndex(p => !p.mort)), t); }
function aube(g) {
  const vie = g.fiefs.filter(f => f.o >= 0).length; if (g.but === 'veillee') return finDeNuit(g, true, `L'aube se lève : les vivants tiennent encore ${vie} fiefs`);
  const note = k => mes(g, k).length * 1000 + mes(g, k).reduce((s, i) => s + g.fiefs[i].t, 0), k = g.joueurs.map((_, i) => i).filter(i => !g.joueurs[i].mort).sort((a, b) => note(b) - note(a))[0]; finir(g, k, `L'aube se lève : ${g.joueurs[k].nom} tient ${mes(g, k).length} fiefs`);
}
function verifierNuit(g) {
  if (g.but === 'veillee' && !g.tombes.length && !g.fiefs.some(f => f.o === MORTS)) return finDeNuit(g, true, 'Plus un seul mort debout : la nuit est vaincue'); const morts = g.fiefs.filter(f => f.o === MORTS).length;
  if (g.but === 'veillee' && morts >= g.fiefs.length * NUIT.submerge) return finDeNuit(g, false, `Les morts tiennent ${morts} fiefs : la veillée est submergée`);
  const v = g.joueurs.flatMap((p, k) => p.mort ? [] : [k]); if (g.but === 'nuit' && v.length === 1) finir(g, v[0], `${g.joueurs[v[0]].nom} est le dernier vivant`);
}
export const menaces = (g, k) => g.vagues.filter(v => g.fiefs[v.vers].o === k).map(v => ({ ...v, n: g.fiefs[v.de].t - 1 }));

// ---------- Le Trône Vacant ----------
const evenement = (g, o) => { if (!g.evt?.neuf) g.evt = { id: ++g.n, l: [], neuf: true }; g.evt.l.push(o); };
export const revenu = (g, k) => TRONE.revenu + TRONE.marche * lieuxDe(g, k, 'marche');
export const progresAmbition = (g, k, a) => AMBITIONS[a.t].p(g, k, a), texteAmbition = (g, a) => AMBITIONS[a.t].t(g, a);
const remplie = (g, k, a) => { const [f, v] = progresAmbition(g, k, a); return f >= v; };
function tirerAmbition(g, k, sauf = '') {
  const pris = g.joueurs[k].buts.map(b => b.t), l = Object.keys(AMBITIONS).filter(t => !pris.includes(t) && t !== sauf).flatMap(t => t === 'royaume' ? [{ t, r: Math.floor(Math.random() * 6) }] : t === 'rivalite' ? g.joueurs.flatMap((p, j) => j === k || p.mort ? [] : [{ t, j }]).slice(0, 9).sort(() => Math.random() - .5).slice(0, 1) : [{ t }]);
  return melanger(l.filter(a => !remplie(g, k, a)))[0] ?? { t: 'elan' };
}
export const bonusDef = (g, i) => ['chateau', 'trone'].includes(g.lieux[i]) ? 1 : 0;
// Fin du tour d'un seigneur : une seule ambition remplie, la meilleure, est récompensée puis remplacée.
function jugerAmbitions(g) {
  const k = g.tour, p = g.joueurs[k], b = p.buts.filter(a => remplie(g, k, a)).sort((x, y) => AMBITIONS[y.t].pts - AMBITIONS[x.t].pts)[0]; if (!b) { g.prises = []; return false; }
  const pts = AMBITIONS[b.t].pts, t = texteAmbition(g, b); p.points += pts; dire(g, `${p.nom} réalise une ambition, +${pts} : ${t[0].toLowerCase() + t.slice(1)}`, k); evenement(g, { c: 'ambition', k, pts, t });
  g.prises = []; p.buts[p.buts.indexOf(b)] = tirerAmbition(g, k, b.t); return couronner(g, k);
}
function couronner(g, k) { if (g.joueurs[k].points < TRONE.points) return false; finir(g, k, `${g.joueurs[k].nom} atteint ${TRONE.points} points et monte sur le trône`); return true; }
function finDuRegne(g) { const n = k => g.joueurs[k].points * 100 + mes(g, k).length, k = g.joueurs.flatMap((p, i) => p.mort ? [] : [i]).sort((a, b) => n(b) - n(a))[0]; finir(g, k, `Après ${TRONE.tours} tours, ${g.joueurs[k].nom} mène avec ${g.joueurs[k].points} points`); }
export const conseilPret = (g, k, c) => g.tour === k && !g.occ && !g.conseils.includes(c) && g.joueurs[k].ecus >= CONSEIL[c].prix && CONSEIL[c].quand.includes(g.etape);
export const ciblesConseil = (g, k, c) => g.fiefs.map((_, i) => i).filter(i => c === 'batisseur' ? g.fiefs[i].o === k && !g.lieux[i] : g.fiefs[i].o !== k && g.fiefs[i].t > 1 && voisins(g, i).some(j => g.fiefs[j].o === k));
function conseiller(g, k, m) {
  if (!royal(g) || !Object.hasOwn(CONSEIL, m.c)) return 'Conseiller inconnu'; const c = CONSEIL[m.c], p = g.joueurs[k];
  if (g.conseils.includes(m.c)) return 'Un conseiller n\'agit qu\'une fois par tour'; if (p.ecus < c.prix) return 'Pas assez d\'écus'; if (!conseilPret(g, k, m.c)) return 'Ce n\'est pas le bon moment'; if (c.cible && !ciblesConseil(g, k, m.c).includes(m.f)) return 'Cible impossible';
  p.ecus -= c.prix; g.conseils.push(m.c); const o = { c: m.c, k, f: c.cible ? m.f : -1 }, nom = c.cible ? g.carte.fiefs[m.f].n : '';
  if (m.c === 'intendante') { g.renf += 3; o.t = 'Trois renforts de plus'; } if (m.c === 'marechal') { g.marechal = true; o.t = '+1 à son meilleur dé d\'attaque ce tour'; }
  if (m.c === 'espionne') { o.n = Math.min(3, g.fiefs[m.f].t - 1); g.fiefs[m.f].t -= o.n; o.t = `${o.n} soldat${o.n > 1 ? 's désertent' : ' déserte'} ${nom}`; } if (m.c === 'batisseur') { g.lieux[m.f] = 'chateau'; o.t = `Un château s'élève à ${nom}`; }
  dire(g, `${c.n} de ${p.nom} : ${o.t}`, k); evenement(g, o); return null;
}
function changerAmbition(g, k, i) {
  const p = g.joueurs[k]; if (!royal(g) || !Number.isInteger(i) || !p.buts[i]) return 'Ambition inconnue'; if (g.change) return 'Un seul changement par tour'; if (p.ecus < TRONE.changer) return 'Pas assez d\'écus';
  p.ecus -= TRONE.changer; g.change = true; p.buts[i] = tirerAmbition(g, k, p.buts[i].t); return null;
}
// Ce que l'ordinateur demande à sa cour, ou null.
function courBot(g, k) {
  const p = g.joueurs[k], pret = c => conseilPret(g, k, c); if (p.buts.some(b => b.t === 'tresor') && p.ecus < 15) return null;
  if (g.etape === 'recruter') return g.renf && p.ecus >= 5 && pret('intendante') ? { t: 'conseil', c: 'intendante' } : null;
  if (g.etape === 'conquerir') {
    const b = meilleure(g, k, 0, .3); if (!b) return null; const n = g.fiefs[b.de].t - 1, c = chanceContre(g, n, b.vers); if (c < .75 && n > 3 && pret('marechal')) return { t: 'conseil', c: 'marechal' };
    return c < .8 && g.fiefs[b.vers].t > 2 && pret('espionne') ? { t: 'conseil', c: 'espionne', f: b.vers } : null;
  }
  if (pret('batisseur')) { const f = ciblesConseil(g, k, 'batisseur').filter(i => bord(g, k, i)).sort((a, b) => g.fiefs[b].t - g.fiefs[a].t)[0]; if (f !== undefined) return { t: 'conseil', c: 'batisseur', f }; }
  const i = p.buts.findIndex(a => { const [x, y] = progresAmbition(g, k, a); return AMBITIONS[a.t].pts > 1 && x < y * .4; }); return !g.change && i >= 0 && p.ecus >= 6 ? { t: 'changer', i } : null;
}

function debutTour(g) {
  if (royal(g)) { const k = g.tour, p = g.joueurs[k]; Object.assign(g, { prises: [], conseils: [], marechal: false, change: false }); p.ecus += revenu(g, k); if (g.fiefs[g.trone].o === k) { p.points += TRONE.siege; dire(g, `${p.nom} tient le trône, +${TRONE.siege} points`, k); evenement(g, { c: 'trone', k, pts: TRONE.siege }); if (couronner(g, k)) return; } }
  donnerRenforts(g);
}
function donnerRenforts(g) { const k = g.tour; Object.assign(g, { etape: 'recruter', renf: renforts(g, k) + (g.presage === 'refuge' ? 2 : 0), conquis: false, force: false, occ: null }); dire(g, `${g.joueurs[k].nom} reçoit ${g.renf} soldats`, k); }
function finTour(g) {
  const p = g.joueurs[g.tour]; if (royal(g) && jugerAmbitions(g)) return;
  if (g.conquis) { if (!g.paquet.length) { g.paquet = melanger(g.defausse); g.defausse = []; } if (g.paquet.length) p.cartes.push(g.paquet.pop()); }
  do { g.tour = (g.tour + 1) % g.joueurs.length; if (g.tour === g.premier) { g.saison++; particularite(g); if (g.phase === 'jeu' && nocturne(g)) verifierNuit(g); if (g.phase === 'jeu' && royal(g) && g.saison > TRONE.tours) finDuRegne(g); if (g.phase !== 'jeu') return; } } while (g.joueurs[g.tour].mort);
  debutTour(g);
}
function finir(g, k, t) { g.phase = 'fin'; g.vainqueur = k; g.occ = null; dire(g, t, k); }
function verifier(g) {
  if (g.phase !== 'jeu' || g.occ) return; if (nocturne(g)) return verifierNuit(g); const k = g.tour, p = g.joueurs[k];
  if (royal(g)) { if (g.joueurs.filter(q => !q.mort).length === 1) finir(g, k, `${p.nom} n'a plus aucun rival`); return; }
  if (g.joueurs.filter(q => !q.mort).length === 1 && !(g.joueurs.length > 2 && g.fiefs.some(f => f.o < 0))) return finir(g, k, `${p.nom} règne sur ${CARTES[g.monde].lieu}`);
  if (p.mission) { const [a, b] = progresMission(g, k, p.mission); if (a >= b) finir(g, k, `${p.nom} accomplit sa mission : ${texteMission(g, k, p.mission).toLowerCase()}`); }
}

// ---------- Cartes ----------
export const lotValide = l => l.length === 3 && (l.some(c => c.s === 'joker') || [1, 3].includes(new Set(l.map(c => c.s)).size));
export const valeurLot = g => REGLAGES.lots[g.lots] ?? 15 + 5 * (g.lots - REGLAGES.lots.length + 1);
export function trouverLot(c) { let m = null; for (let a = 0; a < c.length; a++) for (let b = a + 1; b < c.length; b++) for (let d = b + 1; d < c.length; d++) { const l = [c[a], c[b], c[d]], j = l.filter(x => x.s === 'joker').length; if (lotValide(l) && (!m || j < m.j)) m = { i: [a, b, d], j }; } return m?.i ?? null; }

// ---------- Dés ----------
const de6 = () => 1 + Math.floor(Math.random() * 6), jeter = n => Array.from({ length: n }, de6).sort((a, b) => b - a);
export const comparer = (a, d) => { let pa = 0, pd = 0; for (let i = 0; i < Math.min(a.length, d.length); i++) a[i] > d[i] ? pd++ : pa++; return [pa, pd]; }; // une égalité profite au défenseur
export const plusUn = (l, b) => b ? [l[0] + b, ...l.slice(1)] : l; // bonus au meilleur dé
const ISSUES = {}; // probabilité de chaque résultat, selon le bonus de l'attaquant (-1, 0 ou 1) et le nombre de dés
for (const bo of [-1, 0, 1]) for (const a of [1, 2, 3]) for (const d of [1, 2]) { const r = {}, tot = 6 ** (a + d); for (let n = 0; n < tot; n++) { let x = n; const t = Array.from({ length: a + d }, () => { const v = x % 6 + 1; x = Math.floor(x / 6); return v; }), tri = l => l.sort((p, q) => q - p), c = comparer(plusUn(tri(t.slice(0, a)), bo), tri(t.slice(a))).join(); r[c] = (r[c] || 0) + 1 / tot; } ISSUES[(bo || '') + ':' + a + d] = Object.entries(r).map(([c, p]) => [...c.split(',').map(Number), p]); }
const TABLE = new Map();
export function chance(a, d, bo = 0) { // probabilité de prendre un fief défendu par d soldats, avec a soldats engagés
  if (d <= 0) return 1; if (a <= 0) return 0; if (Math.max(a, d) > 60) { const e = 60 / Math.max(a, d); a = Math.max(1, Math.round(a * e)); d = Math.max(1, Math.round(d * e)); }
  const c = bo * 1e5 + a * 100 + d; if (!TABLE.has(c)) TABLE.set(c, ISSUES[(bo || '') + ':' + Math.min(3, a) + Math.min(2, d)].reduce((s, [pa, pd, p]) => s + p * chance(a - pa, d - pd, bo), 0)); return TABLE.get(c);
}
// Même calcul face aux morts : chaque soldat perdu a une chance de se relever dans le camp d'en face.
const TABLE_MORTS = new Map();
export function chanceContre(g, a, vers) { const D = g.fiefs[vers]; return D.o === MORTS ? chanceMorts(a, D.t, g.presage === 'sang' ? 1 : NUIT.releve) : chance(a, D.t, (g.marechal ? 1 : 0) - bonusDef(g, vers)); }
function chanceMorts(a, d, q) {
  if (d <= 0) return 1; if (a <= 0) return 0; if (a > 40 || d > 60) { const e = Math.min(40 / a, 60 / d); a = Math.max(1, Math.round(a * e)); d = Math.max(1, Math.round(d * e)); } const c = q + '_' + a + '_' + d; if (TABLE_MORTS.has(c)) return TABLE_MORTS.get(c);
  const v = ISSUES[':' + Math.min(3, a) + Math.min(2, d)].reduce((s, [pa, pd, p]) => { if (d - pd <= 0 && !pa) return s + p; let t = 0; for (let r = 0; r <= pa; r++) { const b = [1, pa, pa === 2 ? 1 : 0][r] * q ** r * (1 - q) ** (pa - r); if (b) t += b * chanceMorts(a - pa, d - pd + r, q); } return s + p * t; }, 0); TABLE_MORTS.set(c, v); return v;
}
function attaquer(g, de, vers, des, assaut) {
  const A = g.fiefs[de], D = g.fiefs[vers], k = A.o, def = D.o, p = g.joueurs[k], r = { de, vers, k, def, pa: 0, pd: 0, assaut, leves: 0, ba: g.marechal ? 1 : 0, bd: bonusDef(g, vers) };
  do {
    r.da = jeter(Math.min(des, A.t - 1)); r.dd = jeter(Math.min(2, D.t)); const [pa, pd] = comparer(plusUn(r.da, r.ba), plusUn(r.dd, r.bd));
    A.t -= pa; D.t -= pd; r.pa += pa; r.pd += pd; if (def === MORTS && pa && D.t > 0) { const l = releves(g, pa); D.t += l; r.leves += l; }
  } while (assaut && D.t > 0 && A.t > 1);
  r.gagne = D.t === 0; r.ta = A.t; r.td = D.t; r.id = ++g.n; g.dernier = r; const nom = g.carte.fiefs[vers].n;
  if (!r.gagne) { if (assaut) dire(g, `${nom} résiste à ${p.nom}`, def); return; }
  const min = Math.min(r.da.length, A.t - 1); D.o = k; D.t = min; A.t -= min; g.conquis = true; if (royal(g)) g.prises.push({ def, l: g.lieux[vers] }); dire(g, `${p.nom} prend ${nom}`, k);
  if (def >= 0 && !mes(g, def).length) { const q = g.joueurs[def]; q.mort = true; q.par = k; p.cartes.push(...q.cartes); q.cartes = []; p.ecus += q.ecus; q.ecus = 0; dire(g, `${q.nom} est éliminé, ${p.nom} prend ses cartes${royal(g) ? ' et sa bourse' : ''}`, k); }
  if (A.t > 1) g.occ = { de, vers }; else apresOccupation(g);
}
function apresOccupation(g) { g.occ = null; if (g.joueurs[g.tour].cartes.length > REGLAGES.cartesMax && g.joueurs.filter(q => !q.mort).length > 1) Object.assign(g, { etape: 'recruter', renf: 0, force: true }); }
export const automatique = p => p.bot || p.auto;

// ---------- Ce qui est permis (sert aussi à éclairer la carte) ----------
export const cibles = (g, k, de) => voisins(g, de).filter(i => g.fiefs[i].o !== k && (g.but !== 'veillee' || g.fiefs[i].o < 0)); // en veillée, on n'attaque pas ses alliés
export function relies(g, k, de) { const s = [de]; for (const i of s) for (const j of voisins(g, i)) if (g.fiefs[j].o === k && !s.includes(j)) s.push(j); return s.slice(1); }
export const echangePermis = g => g.etape === 'recruter' && (!g.force || g.joueurs[g.tour].cartes.length >= REGLAGES.cartesMax);

// Exécute l'action d'un joueur. Renvoie un message d'erreur, ou null si tout va bien.
export function agir(g, k, m) { if (g.evt) g.evt.neuf = false; const e = executer(g, k, m); if (!e) verifier(g); return e; }
function executer(g, k, m) {
  const p = g.joueurs[k], ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  if (g.phase === 'salon') {
    if (m.t === 'bot') { if (g.joueurs.length >= REGLAGES.joueursMax) return 'La table est complète'; nouveauJoueur(g, { bot: true }); return null; }
    if (m.t === 'retirer') { if (!g.joueurs[m.j]?.bot) return 'Impossible'; g.joueurs.splice(m.j, 1); return null; }
    if (m.t === 'monde') { if (!Object.hasOwn(CARTES, m.v)) return 'Carte inconnue'; g.monde = String(m.v); return null; }
    if (m.t === 'but') { if (!Object.hasOwn(MODES, m.v)) return 'Mode inconnu'; g.but = String(m.v); return null; }
    if (m.t === 'lancer') return lancer(g);
    return 'La partie n\'a pas commencé';
  }
  if (g.phase === 'fin') { if (m.t !== 'rejouer') return 'La partie est finie'; g.phase = 'salon'; return null; }
  if (m.t === 'remplacer') { const q = g.joueurs[g.tour]; if (q.on || automatique(q)) return 'Ce seigneur est présent'; q.auto = true; dire(g, `Un régent gouverne pour ${q.nom}`, g.tour); return null; }
  if (g.tour !== k) return 'Ce n\'est pas ton tour';
  const F = g.fiefs, max = F.length - 1, mien = i => ent(i, 0, max) && F[i].o === k;
  if (g.occ) { if (m.t !== 'occuper') return 'Installe d\'abord tes soldats'; const { de, vers } = g.occ; if (!ent(m.n, 0, F[de].t - 1)) return 'Un soldat doit rester sur place'; F[de].t -= m.n; F[vers].t += m.n; apresOccupation(g); return null; }
  switch (m.t) {
    case 'conseil': return conseiller(g, k, m);
    case 'changer': return changerAmbition(g, k, m.i);
    case 'recruter':
      if (g.etape !== 'recruter') return 'Le recrutement est terminé'; if (!mien(m.f)) return 'Choisis un de tes fiefs'; if (!ent(m.n, 1, g.renf)) return 'Pas assez de renforts';
      F[m.f].t += m.n; g.renf -= m.n; return null;
    case 'echanger': {
      if (!echangePermis(g)) return 'Tu ne peux pas échanger maintenant'; if (!Array.isArray(m.c) || m.c.length !== 3 || new Set(m.c).size !== 3 || !m.c.every(i => ent(i, 0, p.cartes.length - 1))) return 'Choisis trois cartes';
      const l = m.c.map(i => p.cartes[i]); if (!lotValide(l)) return 'Il faut trois symboles identiques ou trois différents';
      const v = valeurLot(g), f = l.find(c => c.f >= 0 && F[c.f].o === k)?.f; g.lots++; g.renf += v; g.defausse.push(...l); p.cartes = p.cartes.filter(c => !l.includes(c)); if (f !== undefined) F[f].t += 2;
      dire(g, `${p.nom} échange trois cartes contre ${v} soldats${f !== undefined ? `, et 2 de plus à ${g.carte.fiefs[f].n}` : ''}`, k); return null;
    }
    case 'suite':
      if (g.etape === 'recruter') { if (p.cartes.length >= REGLAGES.cartesMax) return 'Tu as trop de cartes : échange un lot'; if (g.renf) return 'Place d\'abord tous tes renforts'; g.etape = 'conquerir'; g.force = false; } else if (g.etape === 'conquerir') g.etape = 'manoeuvrer'; else finTour(g); return null;
    case 'attaquer':
      if (g.etape !== 'conquerir') return 'Ce n\'est pas le moment d\'attaquer'; if (!mien(m.de)) return 'Pars d\'un de tes fiefs'; if (!ent(m.vers, 0, max) || !cibles(g, k, m.de).includes(m.vers)) return 'Cible impossible';
      if (!ent(m.des, 1, Math.min(3, F[m.de].t - 1))) return 'Pas assez de soldats pour autant de dés'; attaquer(g, m.de, m.vers, m.des, m.assaut === true); return null;
    case 'manoeuvrer':
      if (g.etape !== 'manoeuvrer') return 'Ce n\'est pas le moment de manœuvrer'; if (!mien(m.de) || !relies(g, k, m.de).includes(m.vers)) return 'Ces fiefs ne sont pas reliés'; if (!ent(m.n, 1, F[m.de].t - 1)) return 'Un soldat doit rester sur place';
      F[m.de].t -= m.n; F[m.vers].t += m.n; finTour(g); return null;
  }
  return 'Action inconnue';
}

// ---------- Seigneurs gérés par l'ordinateur ----------
const adverse = (g, k, j) => g.fiefs[j].o !== k && (g.but !== 'veillee' || g.fiefs[j].o < 0), ennemis = (g, k, i) => voisins(g, i).reduce((s, j) => s + (adverse(g, k, j) ? g.fiefs[j].t : 0), 0), bord = (g, k, i) => voisins(g, i).some(j => adverse(g, k, j));
function interet(g, k, i) {
  const r = g.carte.fiefs[i].r, f = g.fiefs[i], l = duRoyaume(g, r), m = g.joueurs[k].mission; let v = 1 + 3 * (l.filter(j => g.fiefs[j].o === k).length / l.length) ** 2;
  if (f.o >= 0) { v += .3; if (royaumeTenu(g, f.o, r)) v += 2; const n = mes(g, f.o).length; if (n <= 3) v += 1.2 + g.joueurs[f.o].cartes.length * .4; }
  if (royal(g)) { v += { trone: 3, chateau: 1.2, marche: 1 }[g.lieux[i]] ?? 0; for (const a of g.joueurs[k].buts) { if ((a.t === 'siege' && bonusDef(g, i)) || (['foire', 'negoce'].includes(a.t) && g.lieux[i] === 'marche') || (a.t === 'royaume' && a.r === r) || (a.t === 'rivalite' && a.j === f.o)) v += 1.5; } }
  if (f.o === MORTS) v += (g.tombes.includes(i) ? 2.2 : .4) + (g.vagues.some(w => w.de === i && g.fiefs[w.vers].o === k) ? 1 : 0); if (m?.t === 'royaumes' && (m.a === r || m.b === r)) v += 2; if (m?.t === 'maison' && m.j === f.o) v += 1.5; return v;
}
function meilleure(g, k, plus, seuil) {
  let b = null; for (const de of mes(g, k)) { const n = g.fiefs[de].t - 1 + plus; if (n < 1) continue; for (const vers of cibles(g, k, de)) { const c = chanceContre(g, n, vers); if (c < seuil) continue; const s = c * interet(g, k, vers) * (g.feu.includes(vers) ? .7 : 1) * (g.feu.includes(de) ? .85 : 1) + Math.random() * .2; if (!b || s > b.s) b = { s, de, vers }; } } return b;
}
export function jouerBot(g) {
  const k = g.tour, p = g.joueurs[k], M = mes(g, k), F = g.fiefs;
  if (g.occ) { const { de, vers } = g.occ, t = F[de].t - 1, a = ennemis(g, k, de), b = ennemis(g, k, vers); return agir(g, k, { t: 'occuper', n: !a ? t : !b ? 0 : Math.floor(t * (b >= a * .5 ? .85 : .5)) }); }
  if (royal(g)) { const m = courBot(g, k); if (m) return agir(g, k, m); }
  if (g.etape === 'recruter') {
    if (echangePermis(g)) { const c = trouverLot(p.cartes); if (c) return agir(g, k, { t: 'echanger', c }); }
    if (!g.renf) return agir(g, k, { t: 'suite' });
    const danger = menaces(g, k).filter(m => F[m.vers].t < m.n + 1).sort((a, b) => (g.tombes.includes(b.vers) ? 9 : 0) + b.n - (g.tombes.includes(a.vers) ? 9 : 0) - a.n)[0]; if (danger && g.renf > 3 && Math.random() < .7) return agir(g, k, { t: 'recruter', f: danger.vers, n: Math.min(g.renf - 2, danger.n + 2 - F[danger.vers].t) });
    const but = meilleure(g, k, g.renf, 0)?.de ?? M[0], garde = M.filter(i => i !== but && bord(g, k, i) && royaumeTenu(g, k, g.carte.fiefs[i].r) && ennemis(g, k, i) > F[i].t * 1.5)[0];
    if (garde !== undefined && g.renf >= 4 && Math.random() < .5) return agir(g, k, { t: 'recruter', f: garde, n: Math.floor(g.renf / 3) });
    return agir(g, k, { t: 'recruter', f: but, n: g.renf });
  }
  if (g.etape === 'conquerir') { const b = meilleure(g, k, 0, g.conquis ? .68 : .55); return b ? agir(g, k, { t: 'attaquer', de: b.de, vers: b.vers, des: Math.min(3, F[b.de].t - 1), assaut: true }) : agir(g, k, { t: 'suite' }); }
  const de = M.filter(i => !bord(g, k, i) && F[i].t > 1).sort((a, b) => F[b].t - F[a].t)[0];
  if (de !== undefined) { const vers = relies(g, k, de).filter(i => bord(g, k, i)).sort((a, b) => ennemis(g, k, b) - ennemis(g, k, a))[0]; if (vers !== undefined) return agir(g, k, { t: 'manoeuvrer', de, vers, n: F[de].t - 1 }); }
  return agir(g, k, { t: 'suite' });
}
// Délai avant la prochaine étape automatique, ou null s'il faut attendre un joueur.
export function delai(g) { if (g.phase !== 'jeu' || !automatique(g.joueurs[g.tour])) return null; if (g.nuitEvt && g.nuitEvt.id >= g.n - 1 && g.saison > 1) return 5200; if (g.evt?.neuf) return g.evt.l.some(o => o.c === 'ambition') ? 3800 : 1900; return g.dernier && g.dernier.id >= g.n - 2 && g.etape === 'conquerir' ? 1900 : 800; }
export function etapeAuto(g) { if (g.phase === 'jeu' && automatique(g.joueurs[g.tour])) jouerBot(g); }

// Ce qu'un joueur a le droit de voir (k = -1 pour le grand écran).
export function vue(g, k) {
  const { paquet, defausse, aube: secret, ...pub } = g; // l'heure de l'aube reste un mystère
  return { ...pub, moi: k, joueurs: g.joueurs.map((p, i) => { const { jeton, ...q } = p; return i === k ? q : { ...q, cartes: q.cartes.length, mission: null, buts: null }; }) };
}

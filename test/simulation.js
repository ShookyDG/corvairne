// Vérifie les cartes et les règles, puis fait jouer des parties complètes à des robots.
import assert from 'node:assert';
import { creerCarte, CARTES } from '../public/carte.js';
import * as G from '../public/jeu.js';
for (const type of Object.keys(CARTES)) for (let i = 0; i < 100; i++) { const c = creerCarte(type, i * 1231), vus = new Set([0]); for (const a of vus) c.fiefs[a].v.forEach(b => vus.add(b)); assert.equal(vus.size, c.fiefs.length, 'tout doit être relié'); assert.equal(c.fiefs.length, type === 'terre' ? 44 : 42); c.fiefs.forEach((f, a) => { assert(f.v.length); f.v.forEach(b => assert(c.fiefs[b].v.includes(a))); }); }
console.log('400 cartes valides');
assert.deepEqual(G.comparer([6, 3, 1], [6, 2]), [1, 1]); assert.deepEqual(G.comparer([5], [4, 4]), [0, 1]); assert.deepEqual(G.comparer([2, 2], [2, 2]), [2, 0]);
assert(Math.abs(G.chance(1, 1) - .41667) < .001);
const C = (...s) => s.map(x => ({ s: x, f: -1 })); assert(G.lotValide(C('tour', 'tour', 'tour')) && G.lotValide(C('tour', 'lance', 'cheval')) && G.lotValide(C('tour', 'tour', 'joker')) && !G.lotValide(C('tour', 'tour', 'lance')));
assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(lots => G.valeurLot({ lots })), [4, 6, 8, 10, 12, 15, 20, 25]);
const neuve = () => { const g = G.nouvellePartie(); for (const n of 'ABC') G.nouveauJoueur(g, { nom: n, jeton: n.repeat(20) }); assert(G.agir(g, 0, { t: 'lancer' }), 'la carte est obligatoire'); G.agir(g, 0, { t: 'monde', v: 'corvaine' }); assert.equal(G.agir(g, 0, { t: 'lancer' }), null); return g; };
{ const g = neuve(), k = g.tour, a = (k + 1) % 3; assert(g.fiefs.filter(f => f.o === k).reduce((s, f) => s + f.t, 0) === 35);
  assert(G.agir(g, a, { t: 'suite' })); assert(G.agir(g, k, { t: 'suite' })); const f = g.fiefs.findIndex(x => x.o === k); assert(G.agir(g, k, { t: 'recruter', f, n: 1.5 })); assert.equal(G.agir(g, k, { t: 'recruter', f, n: g.renf }), null);
  g.joueurs[k].cartes = C('tour', 'tour', 'lance', 'lance', 'cheval'); assert(G.agir(g, k, { t: 'suite' }), 'échange obligatoire'); assert(G.agir(g, k, { t: 'echanger', c: [0, 0, 1] })); assert.equal(G.agir(g, k, { t: 'echanger', c: [0, 2, 4] }), null); assert.equal(g.renf, 4);
  const v = G.vue(g, a), s = JSON.stringify(v); assert(!s.includes('jeton') && !s.includes('paquet')); assert.equal(v.joueurs[k].cartes, 2); assert.equal(v.joueurs[k].mission, null); assert(v.joueurs[a].mission); }
{ const g = neuve(), k = g.tour, a = (k + 1) % 3, de = 0, vers = g.carte.fiefs[0].v[0]; g.fiefs.forEach(f => { f.o = (k + 2) % 3; f.t = 3; }); g.fiefs[de] = { o: k, t: 200 }; g.fiefs[vers] = { o: a, t: 1 }; g.joueurs.forEach(p => p.mission = { t: 'fiefs' });
  g.joueurs[a].cartes = C('tour', 'tour', 'tour', 'lance'); g.joueurs[k].cartes = C('lance', 'cheval'); g.etape = 'conquerir';
  assert.equal(G.agir(g, k, { t: 'attaquer', de, vers, des: 3, assaut: true }), null); assert(g.joueurs[a].mort && g.occ); assert(G.agir(g, k, { t: 'suite' })); assert.equal(G.agir(g, k, { t: 'occuper', n: 5 }), null); assert.equal(g.etape, 'recruter'); assert.equal(g.joueurs[k].cartes.length, 6); }
{ const g = neuve(); g.phase = 'salon'; g.monde = 'archipel'; G.agir(g, 0, { t: 'lancer' }); const [a, b] = g.carte.routes[g.fermees[0]]; assert.equal(g.fermees.length, 4); assert(!G.voisins(g, a).includes(b) && g.carte.fiefs[a].v.includes(b)); }
{ const g = neuve(); g.phase = 'salon'; g.monde = 'braise'; G.agir(g, 0, { t: 'lancer' }); const f = g.feu[0]; g.fiefs[f].t = 9; g.joueurs.forEach(p => p.mission = { t: 'fiefs' }); for (let i = 0; i < 3; i++) { g.renf = 0; for (let j = 0; j < 3; j++) assert.equal(G.agir(g, g.tour, { t: 'suite' }), null); } assert.equal(g.fiefs[f].t, 5); assert.equal(g.feu.length, 3); }
console.log('Règles vérifiées');
for (const monde of Object.keys(CARTES)) for (const but of ['missions', 'total']) for (const n of [2, 4, 6]) {
  const N = 30, ordre = Array(n).fill(0), tours = [];
  for (let e = 0; e < N; e++) {
    const g = G.nouvellePartie(); g.but = but; g.monde = monde; for (let i = 0; i < n; i++) G.nouveauJoueur(g, { bot: true }); G.agir(g, 0, { t: 'lancer' }); const premier = g.premier; let pas = 0;
    while (g.phase === 'jeu') { assert(++pas < 60000, 'partie sans fin'); const err = G.jouerBot(g); assert(!err, err); assert(g.fiefs.every(f => f.t >= 1 && Number.isInteger(f.t))); assert.equal(g.paquet.length + g.defausse.length + g.joueurs.reduce((s, p) => s + p.cartes.length, 0), g.fiefs.length + 2); }
    ordre[(g.vainqueur - premier + n) % n]++; tours.push(g.saison);
  }
  tours.sort((a, b) => a - b); console.log(`${monde}, ${but}, ${n} joueurs : ${tours[N / 2]} tours en médiane, ${tours[N - 1]} au plus, victoires selon l'ordre ${ordre.map(v => Math.round(100 * v / N) + '%').join(' ')}`);
}

// Fabrique public/terre.js à partir des contours Natural Earth (domaine public).
// Pour le relancer : npm install --no-save world-atlas topojson-client polygon-clipping polylabel && node outils/terre.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const req = createRequire(process.cwd() + '/'), topo = req('topojson-client'), pc = req('polygon-clipping'), atlas = req('world-atlas/countries-110m.json');
const pl = (await import(pathToFileURL(req.resolve('polylabel')))), polylabel = pl.default?.default ?? pl.default;
const pays = {}; for (const f of topo.feature(atlas, atlas.objects.countries).features) { const c = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates; pays[f.properties.name] = c.map(p => p.map(a => { const est = f.properties.name === 'Russia'; return a.map(([x, y]) => [est && x < -100 ? x + 360 : x, y]); })); }
const pris = new Set(), P = (...n) => n.flatMap(x => { if (!pays[x]) throw new Error('pays inconnu : ' + x); pris.add(x); return pays[x]; });
// Coupe ondulée : garde ce qui est entre deux longitudes (o, e) et deux latitudes (s, n).
const onde = v => Math.sin(v * .55) * .9 + Math.sin(v * 1.7) * .4;
function zone({ o = -200, e = 220, s = -90, n = 90 }) {
  const a = []; for (let y = s; y <= n; y += 1) a.push([o <= -200 ? o : o + onde(y), y]); for (let x = o; x <= e; x += 1) a.push([x, n >= 90 ? n : n + onde(x)]);
  for (let y = n; y >= s; y -= 1) a.push([e >= 220 ? e : e + onde(y), y]); for (let x = e; x >= o; x -= 1) a.push([x, s <= -90 ? s : s + onde(x)]);
  return [[[...a, a[0]]]];
}
const C = (l, ...z) => z.flatMap(q => pc.intersection(l, zone(q)));
const CA = P('Canada'), US = P('United States of America'), BR = P('Brazil'), RU = P('Russia'), CN = P('China'), AU = P('Australia'), ID = P('Indonesia'), FR = P('France');
const CONTINENTS = ['Amérique du Nord', 'Amérique du Sud', 'Europe', 'Afrique', 'Asie', 'Océanie'];
const R = [ // [continent, nom, contours]
  [0, 'Grand Nord', [...C(US, { e: -130, s: 50 }), ...C(CA, { e: -102, s: 60 })]], [0, 'Rocheuses', C(CA, { e: -96, s: 20, n: 60 })], [0, 'Baie d\'Hudson', [...C(CA, { o: -96, n: 60 }), ...C(CA, { o: -102, s: 60 })]], [0, 'Groenland', P('Greenland')],
  [0, 'Côte pacifique', C(US, { o: -130, e: -106, n: 50 })], [0, 'Grandes Plaines', C(US, { o: -106, e: -90 })], [0, 'Côte atlantique', C(US, { o: -90 })],
  [0, 'Mésoamérique', P('Mexico', 'Guatemala', 'Belize', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama', 'Cuba', 'Haiti', 'Dominican Rep.', 'Jamaica', 'Puerto Rico', 'Bahamas', 'Trinidad and Tobago')],
  [1, 'Llanos', [...P('Colombia', 'Venezuela', 'Ecuador', 'Guyana', 'Suriname'), ...C(FR, { e: -40 })]], [1, 'Amazonie', C(BR, { s: -10 })], [1, 'Plateau brésilien', C(BR, { n: -10 })], [1, 'Altiplano', P('Peru', 'Bolivia')], [1, 'Cône Sud', P('Argentina', 'Chile', 'Uruguay', 'Paraguay')],
  [2, 'Îles du Nord', P('United Kingdom', 'Ireland', 'Iceland')], [2, 'Scandinavie', P('Norway', 'Sweden', 'Finland', 'Denmark')], [2, 'Ibérie', P('Spain', 'Portugal')], [2, 'Rhin et Loire', [...C(FR, { o: -20 }), ...P('Belgium', 'Netherlands', 'Luxembourg', 'Germany', 'Switzerland')]],
  [2, 'Adriatique', P('Italy', 'Austria', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Montenegro', 'Kosovo', 'Albania', 'Macedonia', 'Greece', 'Bulgaria')], [2, 'Carpates', P('Poland', 'Czechia', 'Slovakia', 'Hungary', 'Romania', 'Moldova', 'Ukraine', 'Belarus', 'Lithuania', 'Latvia', 'Estonia')], [2, 'Volga', C(RU, { e: 58 })],
  [3, 'Atlas', P('Morocco', 'Algeria', 'Tunisia', 'W. Sahara')], [3, 'Vallée du Nil', P('Libya', 'Egypt', 'Sudan')], [3, 'Sahel', P('Mauritania', 'Mali', 'Niger', 'Chad', 'Senegal', 'Gambia', 'Burkina Faso')], [3, 'Golfe de Guinée', P('Guinea-Bissau', 'Guinea', 'Sierra Leone', 'Liberia', "Côte d'Ivoire", 'Ghana', 'Togo', 'Benin', 'Nigeria', 'Cameroon', 'Eq. Guinea')],
  [3, 'Corne', P('Ethiopia', 'Eritrea', 'Djibouti', 'Somalia', 'Somaliland', 'Kenya', 'Uganda', 'S. Sudan')], [3, 'Bassin du Congo', P('Dem. Rep. Congo', 'Congo', 'Gabon', 'Central African Rep.', 'Rwanda', 'Burundi', 'Tanzania', 'Angola')], [3, 'Kalahari', P('South Africa', 'Namibia', 'Botswana', 'Zimbabwe', 'Zambia', 'Malawi', 'Mozambique', 'Lesotho', 'eSwatini')], [3, 'Madagascar', P('Madagascar')],
  [4, 'Oural', C(RU, { o: 58, e: 100 })], [4, 'Taïga orientale', C(RU, { o: 100 })], [4, 'Steppes', P('Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan')], [4, 'Levant', P('Turkey', 'Syria', 'Lebanon', 'Israel', 'Palestine', 'Jordan', 'Iraq', 'Georgia', 'Armenia', 'Azerbaijan', 'Cyprus', 'N. Cyprus')],
  [4, 'Arabie', P('Saudi Arabia', 'Yemen', 'Oman', 'United Arab Emirates', 'Qatar', 'Kuwait')], [4, 'Plateau iranien', P('Iran', 'Afghanistan', 'Pakistan')], [4, 'Gange et Dekkan', P('India', 'Bangladesh', 'Nepal', 'Bhutan', 'Sri Lanka')], [4, 'Gobi et Tibet', [...C(CN, { e: 105 }), ...P('Mongolia')]],
  [4, 'Asie orientale', [...C(CN, { o: 105 }), ...P('Taiwan')]], [4, 'Japon et Corée', P('Japan', 'South Korea', 'North Korea')], [4, 'Mékong', P('Myanmar', 'Thailand', 'Laos', 'Cambodia', 'Vietnam')],
  [5, 'Insulinde', [...C(ID, { e: 132 }), ...P('Malaysia', 'Brunei', 'Timor-Leste', 'Philippines')]], [5, 'Papouasie', [...C(ID, { o: 132 }), ...P('Papua New Guinea', 'Solomon Is.', 'Vanuatu', 'New Caledonia')]], [5, 'Désert australien', C(AU, { e: 134 })], [5, 'Queensland', C(AU, { o: 134 })], [5, 'Aotearoa', P('New Zealand')],
];
console.log('laissés de côté :', Object.keys(pays).filter(n => !pris.has(n)).join(', '));
// Projection maison : l'Europe est élargie pour rester jouable sur un téléphone.
const courbe = pts => v => { let i = pts.findIndex(p => v <= p[0]); i = i < 1 ? (i === 0 ? 1 : pts.length - 1) : i; const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + (d - b) * (v - a) / (c - a); };
const X0 = courbe([[-170, 14], [-35, 355], [-12, 405], [45, 655], [60, 703], [190, 992]]), Y0 = courbe([[-56, 682], [32, 368], [38, 335], [70, 105], [84, 14]]);
const lisse = (f, l) => v => (f(v - l) + f(v - l / 2) + f(v) + f(v + l / 2) + f(v + l)) / 5, X = lisse(X0, 5), Y = lisse(Y0, 3), proj = ([x, y]) => [X(x), Y(y)];
const dense = a => a.slice(0, -1).flatMap((p, i) => { const q = a[i + 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.2)); return Array.from({ length: n }, (_, t) => [p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n]); });
const aire = a => Math.abs(a.reduce((s, p, i) => { const q = a[(i + 1) % a.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), f1 = v => Math.round(v * 10) / 10;
const regions = R.map(([r, n, l]) => {
  const u = pc.union(...l.map(p => [p])).map(p => p.map(dense)), ecran = u.map(p => p.map(a => a.map(proj))).filter(p => aire(p[0]) > 5), gros = ecran.slice().sort((a, b) => aire(b[0]) - aire(a[0]))[0], c = polylabel(gros, .5);
  const [px, py] = { 'Cône Sud': [277, 612], 'Îles du Nord': [448, 219], 'Rhin et Loire': [488, 262], 'Altiplano': [262, 531], 'Plateau brésilien': [326, 550], 'Amazonie': [301, 497], 'Llanos': [264, 460] }[n] ?? c; // quelques pions écartés à la main
  return { r, n, geo: u.filter(p => aire(p[0].map(proj)) > 5), ecran, x: f1(px), y: f1(py), rayon: Math.round(c.distance) };
});
const segs = regions.map(q => q.geo.flatMap(p => p.flatMap(a => a.map((s, i) => [s, a[(i + 1) % a.length]]))));
const dist = (m, [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * t - m[0], a[1] + dy * t - m[1]); };
const v = regions.map(() => []), T = { cote: [], front: [] };
segs.forEach((S, i) => S.forEach(s => {
  const m = [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2]; let j = -1;
  for (let k = 0; k < segs.length && j < 0; k++) if (k !== i && segs[k].some(q => Math.abs(q[0][0] - m[0]) < 3 && Math.abs(q[0][1] - m[1]) < 3 && dist(m, q) < .03)) j = k;
  if (j < 0) T.cote.push(s); else { if (!v[i].includes(j)) v[i].push(j); if (!v[j].includes(i)) v[j].push(i); if (regions[i].r !== regions[j].r && i < j) T.front.push(s); }
}));
const chaine = l => { let s = '', f = null; for (const [a, b] of l) { const A = proj(a).map(f1).join(' '), B = proj(b).map(f1).join(' '); if (A === B) continue; s += (A === f ? '' : 'M' + A) + 'L' + B; f = B; } return s; };
const num = n => { const i = regions.findIndex(q => q.n === n); if (i < 0) throw new Error(n); return i; };
const MERS = [['Grand Nord', 'Taïga orientale'], ['Baie d\'Hudson', 'Groenland'], ['Groenland', 'Îles du Nord'], ['Îles du Nord', 'Rhin et Loire'], ['Îles du Nord', 'Scandinavie'], ['Ibérie', 'Atlas'], ['Adriatique', 'Vallée du Nil'], ['Mésoamérique', 'Côte atlantique'], ['Plateau brésilien', 'Golfe de Guinée'], ['Corne', 'Arabie'], ['Madagascar', 'Kalahari'], ['Madagascar', 'Corne'], ['Gange et Dekkan', 'Insulinde'], ['Asie orientale', 'Insulinde'], ['Insulinde', 'Désert australien'], ['Papouasie', 'Queensland'], ['Queensland', 'Aotearoa']];
const routes = []; for (const [a, b] of MERS) { const i = num(a), j = num(b); if (v[i].includes(j)) { console.log('déjà voisins :', a, b); continue; } v[i].push(j); v[j].push(i); routes.push([i, j]); }
regions.forEach((q, i) => console.log(q.n, q.x, q.y, 'r' + q.rayon, '→', v[i].map(j => regions[j].n).join(', ')));
const carte = { royaumes: CONTINENTS, routes, fiefs: regions.map((q, i) => ({ n: q.n, x: q.x, y: q.y, r: q.r, v: v[i] })) };
const chemins = regions.map(q => q.ecran.flatMap(p => p.map(a => { let s = '', f = ''; for (const pt of a) { const c = pt.map(f1).join(' '); if (c !== f) s += (s ? 'L' : 'M') + c; f = c; } return s + 'Z'; })).join(''));
writeFileSync(new URL('../public/terre.js', import.meta.url), `// Fichier fabriqué par outils/terre.mjs. Contours : Natural Earth (domaine public).\nexport const TERRE = ${JSON.stringify(carte)};\nexport const TRACES = ${JSON.stringify({ d: chemins, cote: chaine(T.cote), front: chaine(T.front) })};\n`);

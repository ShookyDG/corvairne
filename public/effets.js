// Tout ce qui bouge par-dessus la carte : armées, étincelles, météo, navires, volcan, feux d'artifice.
import { L, H } from './carte.js';
import { MAISONS, MORTS, nocturne, royal } from './jeu.js';
import { son } from './son.js';
import { themeDe, VERDATRE } from './dessin.js';
const TAU = Math.PI * 2, al = (a, b) => a + Math.random() * (b - a), CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;
function nuageImage(c, n = 22) { const e = document.createElement('canvas'); e.width = 260; e.height = 150; const x = e.getContext('2d'); for (let i = 0; i < n; i++) { const cx = al(65, 195), cy = al(55, 95), r = al(26, 55), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${c},.2)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, 260, 150); } return e; }

// ambiance : navires, nuages, météo. telephone : seulement les moments importants pour ce joueur. couvre : la carte dépasse du cadre.
const bouffees = {}; function bouffee(c) { if (bouffees[c]) return bouffees[c]; const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, c); d.addColorStop(1, c + '00'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); return bouffees[c] = e; }
export function creerEffets(el, { ambiance = false, telephone = false, couvre = false } = {}) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.className = 'effets'; if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  let P = [], g = null, carte = '', houle = [], vague = '#fff', navires = [], oiseaux = [], nuages = [], orages = [], tourne = false, t0 = 0, qualite = 1, lent = 0, eclat = 0, fete = 0, images = null;
  const F = i => g.carte.fiefs[i], couleur = k => k === MORTS ? VERDATRE : k < 0 ? '#d9c79a' : MAISONS[g.joueurs[k].mai].c, plus = (n, f) => { for (let i = 0; i < Math.ceil(n * (qualite ? 1 : .5)); i++) P.push({ vx: 0, vy: 0, g: 0, age: 0, vie: 1, s: 3, ...f(i) }); };
  const dans = (ms, f) => setTimeout(() => { if (cv.isConnected) f(); reveiller(); }, ms);
  const secouer = (n = 5, d = 320) => { if (!CALME) el.animate([0, 1, -1, .7, -.6, .3, 0].map(k => ({ transform: `translate(${k * n}px, ${-k * n * .6}px)` })), { duration: d }); };

  // ---------- Dessin d'une particule ----------
  function peindre(p) {
    const q = p.age / p.vie, a = p.a ?? 1; x.globalAlpha = Math.max(0, Math.min(1, a * (q < .1 ? q * 10 : 1 - Math.max(0, (q - .5) / .5)))); x.fillStyle = x.strokeStyle = p.c || '#fff';
    switch (p.k) {
      case 'etincelle': x.lineWidth = p.s * .6; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); x.stroke(); break;
      case 'fumee': { const r = p.s * (1 + q * 2.2); x.globalAlpha *= .55; x.drawImage(bouffee(p.c), p.x - r, p.y - r, r * 2, r * 2); break; }
      case 'confetti': x.save(); x.translate(p.x, p.y); x.rotate(p.r + p.age * p.vr); x.scale(1, Math.cos(p.age * 9 + p.r)); x.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); x.restore(); break;
      case 'anneau': x.lineWidth = p.s * (1 - q) + 1; x.beginPath(); x.arc(p.x, p.y, p.r * (1 - (1 - q) ** 3), 0, TAU); x.stroke(); break;
      case 'rayon': { const d = x.createLinearGradient(0, p.y - 130, 0, p.y); d.addColorStop(0, 'transparent'); d.addColorStop(1, p.c); x.fillStyle = d; x.globalAlpha *= .75; const w = 21 * (1 - q * .5); x.fillRect(p.x - w, p.y - 130, w * 2, 138); break; }
      case 'texte': x.globalAlpha = Math.min(1, (1 - q) * 2.5); x.font = `800 ${p.s}px Texte, sans-serif`; x.textAlign = 'center'; x.lineWidth = p.s * .24; x.lineJoin = 'round'; x.strokeStyle = '#10242b'; { const y = p.y - 46 * (1 - (1 - q) ** 2); x.strokeText(p.t, p.x, y); x.fillText(p.t, p.x, y); } break;
      case 'soldat': { const m = Math.min(1, q * 1.05), px = p.x + (p.bx - p.x) * m + p.dx, py = p.y + (p.by - p.y) * m + p.dy - Math.abs(Math.sin(p.age * 24 + p.dx)) * 4; x.globalAlpha = q > .94 ? 0 : 1; x.fillStyle = '#10242b'; x.beginPath(); x.ellipse(px, py + 6, 5, 2, 0, 0, TAU); x.fill(); x.fillStyle = p.c; x.strokeStyle = '#10242b'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(px - 4, py - 5, 8, 10, 3); x.fill(); x.stroke(); x.fillStyle = p.c === VERDATRE ? '#b9cf86' : '#f0d3ac'; x.beginPath(); x.arc(px, py - 8, 3.4, 0, TAU); x.fill(); x.stroke(); if (p.d) { x.beginPath(); x.moveTo(px + 5, py + 4); x.lineTo(px + 5, py - 23); x.stroke(); x.fillStyle = p.c; x.beginPath(); x.moveTo(px + 5, py - 23); x.lineTo(px + 19, py - 19 + Math.sin(p.age * 14) * 2); x.lineTo(px + 5, py - 13); x.fill(); x.stroke(); } break; }
      case 'fleche': { const X = p.x + (p.bx - p.x) * q, Y = p.y + (p.by - p.y) * q - Math.sin(q * Math.PI) * p.h, r = Math.atan2((p.by - p.y) - Math.cos(q * Math.PI) * Math.PI * p.h, p.bx - p.x); x.globalAlpha = 1; x.lineWidth = 2; x.strokeStyle = '#fff3cf'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - Math.cos(r) * 13, Y - Math.sin(r) * 13); x.stroke(); break; }
      case 'bombe': { const X = p.x + (p.bx - p.x) * q, Y = p.y + (p.by - p.y) * q - Math.sin(q * Math.PI) * 170; x.globalAlpha = 1; x.shadowColor = '#ff7a2f'; x.shadowBlur = 22; x.fillStyle = '#ffd257'; x.beginPath(); x.arc(X, Y, 8, 0, TAU); x.fill(); x.shadowBlur = 0; if (Math.random() < .7) plus(1, () => ({ k: 'fumee', x: X, y: Y, c: '#ff7a2f', s: 7, vie: .5 })); break; }
      case 'eclair': x.globalAlpha = q < .25 || (q > .4 && q < .6) ? 1 : .15; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = '#fff8d8'; x.shadowColor = '#9fd0ff'; x.shadowBlur = 18; x.beginPath(); p.pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.shadowBlur = 0; break;
      default: x.beginPath(); x.arc(p.x, p.y, p.s, 0, TAU); x.fill();
    }
  }

  // ---------- Moments de jeu ----------
  const etincelles = (X, Y, n, c = ['#fff3c4', '#ffc94d', '#ff8a3a']) => plus(n, () => { const a = al(0, TAU), v = al(80, 330); return { k: 'etincelle', x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 420, vie: al(.3, .7), s: al(2, 5), c: c[Math.floor(al(0, c.length))] }; });
  const fumee = (X, Y, n, c = '#cbbfa8', s = 13) => plus(n, () => ({ k: 'fumee', x: X + al(-16, 16), y: Y + al(-10, 12), vx: al(-22, 22), vy: al(-42, -8), vie: al(.6, 1.3), s: al(s * .6, s * 1.3), c }));
  const texte = (X, Y, t, c, s = 34) => P.push({ k: 'texte', x: X, y: Y, t, c, s, age: 0, vie: 1.7 });
  function marche(a, b, c, n) { const A = F(a), B = F(b); if (Math.abs(A.x - B.x) > 600) return 0; const d = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / d, uy = (B.y - A.y) / d; plus(n, i => { const r = Math.floor(i / 3), c3 = i % 3 - 1; return { k: 'soldat', x: A.x, y: A.y, bx: B.x - ux * 16, by: B.y - uy * 16, dx: -ux * r * 13 - uy * c3 * 12, dy: -uy * r * 13 + ux * c3 * 12, vie: .72, c, d: i === 1 }; }); return 620; }
  function bataille(r) {
    const A = F(r.de), B = F(r.vers), c = couleur(r.k), mien = !telephone || r.k === g.moi || r.def === g.moi, s = n => mien && son(n); s('des'); s('marche');
    const t = marche(r.de, r.vers, c, Math.min(9, 4 + r.pa + r.pd)); if (r.assaut && t) dans(150, () => { s('fleches'); plus(9, () => ({ k: 'fleche', x: A.x + al(-14, 14), y: A.y + al(-12, 12), bx: B.x + al(-20, 20), by: B.y + al(-16, 16), h: al(30, 80), vie: al(.35, .5) })); });
    dans(t, () => {
      s('choc'); secouer(2 + Math.min(7, r.pa + r.pd), 360); etincelles(B.x, B.y, 26 + 4 * (r.pa + r.pd)); fumee(B.x, B.y, 9); P.push({ k: 'anneau', x: B.x, y: B.y, r: 60, s: 9, c: '#fff3c4', age: 0, vie: .45 });
      if (r.pa) texte(A.x, A.y - 18, '−' + r.pa, '#ff8a6a'); if (r.pd) texte(B.x, B.y - 18, '−' + r.pd, '#ff8a6a');
      if (r.gagne) dans(330, () => { s(telephone && r.def === g.moi ? 'repousse' : 'conquete'); P.push({ k: 'anneau', x: B.x, y: B.y, r: 135, s: 18, c, age: 0, vie: .85 }, { k: 'rayon', x: B.x, y: B.y, c, age: 0, vie: 1.2 }); confettis(B.x, B.y - 10, 34, [c, '#fff6dc', '#ffc94d']); }); else if (r.assaut) dans(330, () => s('repousse'));
    });
  }
  const confettis = (X, Y, n, C, v = 260) => plus(n, () => { const a = al(-Math.PI, 0); return { k: 'confetti', x: X, y: Y, vx: Math.cos(a) * al(40, v), vy: Math.sin(a) * al(120, v * 1.3), g: 460, vie: al(1, 1.9), s: al(3, 6), r: al(0, 6), vr: al(-7, 7), c: C[Math.floor(al(0, C.length))] }; });
  function eruption(l) {
    son('eruption'); secouer(9, 1400); eclat = .6; const X = 500, Y = 345; for (let i = 0; i < 6; i++) dans(i * 110, () => { etincelles(X, Y, 26, ['#ffd257', '#ff7a2f', '#e8432a']); fumee(X, Y - 10, 6, '#5a4a4c', 28); });
    l.forEach((i, n) => { const B = F(i); dans(250 + n * 260, () => P.push({ k: 'bombe', x: X, y: Y, bx: B.x, by: B.y, age: 0, vie: 1.1 })); dans(1350 + n * 260, () => { son('choc'); etincelles(B.x, B.y, 34, ['#ffd257', '#ff7a2f', '#e8432a']); fumee(B.x, B.y, 9, '#ff7a2f', 18); fumee(B.x, B.y, 8, '#4a3a3c', 20); secouer(5); }); });
  }
  // La horde avance : les cimetières s'ouvrent, puis chaque assaut se joue l'un après l'autre.
  function nuit(e) {
    const s = n => !telephone && son(n); s('glas'); e.leves.forEach((i, n) => dans(n * 90, () => { const f = F(i); P.push({ k: 'rayon', x: f.x, y: f.y + 16, c: '#a6d84a', age: 0, vie: 1.2 }, { k: 'anneau', x: f.x, y: f.y, r: 62, s: 9, c: '#a6d84a', age: 0, vie: .8 }); fumee(f.x, f.y, 8, '#8fb04a', 17); }));
    e.l.forEach((r, n) => dans(500 + n * 330, () => { const B = F(r.vers), t = r.de >= 0 ? marche(r.de, r.vers, VERDATRE, Math.min(9, r.n + 1)) : 0; if (!n) s('horde'); dans(t, () => { if (!telephone || r.def === g.moi) son('choc'); etincelles(B.x, B.y, 16, ['#fff3c4', '#a6d84a', '#ff8a3a']); fumee(B.x, B.y, 6, '#8fb04a'); if (r.pd) texte(B.x, B.y - 18, '−' + r.pd, '#ff8a6a'); if (r.gagne) { P.push({ k: 'anneau', x: B.x, y: B.y, r: 110, s: 15, c: '#a6d84a', age: 0, vie: .8 }); secouer(4); } }); }));
    e.pures.forEach(i => dans(900, () => { const f = F(i); s('cartes'); P.push({ k: 'rayon', x: f.x, y: f.y + 16, c: '#fff6d0', age: 0, vie: 1.8 }, { k: 'anneau', x: f.x, y: f.y, r: 150, s: 16, c: '#fff6d0', age: 0, vie: 1.1 }); confettis(f.x, f.y, 26, ['#fff6d0', '#ffe08a']); }));
  }
  // La cour : ambition réalisée, points du trône ou coup d'un conseiller.
  function cour(e, s) {
    for (const o of e.l) {
      const c = couleur(o.k), T = F(g.trone), B = o.f >= 0 ? F(o.f) : null;
      if (o.c === 'ambition') { son('ambition'); confettis(500, 330, 70, [c, '#ffc94d', '#fff6dc'], 420); texte(500, 300, '+' + o.pts, '#ffd257', 74); }
      if (o.c === 'trone') { s('cartes'); P.push({ k: 'rayon', x: T.x, y: T.y + 16, c: '#ffd257', age: 0, vie: 1.6 }, { k: 'anneau', x: T.x, y: T.y, r: 120, s: 14, c, age: 0, vie: 1 }); texte(T.x, T.y - 22, '+' + o.pts, '#ffd257', 40); }
      if (o.c === 'intendante') s('cartes');
      if (o.c === 'marechal') { s('attaque'); g.fiefs.forEach((f, i) => { if (f.o === o.k) P.push({ k: 'anneau', x: F(i).x, y: F(i).y, r: 46, s: 7, c: '#ffd257', age: 0, vie: .8 }); }); }
      if (o.c === 'espionne') { s('espion'); fumee(B.x, B.y, 16, '#7a5aa8', 20); texte(B.x, B.y - 18, '−' + o.n, '#e0b0ff'); }
      if (o.c === 'batisseur') { s('batir'); fumee(B.x, B.y + 14, 12); P.push({ k: 'rayon', x: B.x, y: B.y + 16, c: '#ffe08a', age: 0, vie: 1.3 }, { k: 'anneau', x: B.x, y: B.y, r: 80, s: 11, c, age: 0, vie: .8 }); etincelles(B.x, B.y + 10, 16); }
    }
  }
  function foudre(X, Y, fort) { const pts = [[X + al(-30, 30), Y - 150]]; for (let y = Y - 130; y < Y; y += al(14, 30)) pts.push([X + al(-22, 22), y]); pts.push([X, Y]); P.push({ k: 'eclair', pts, age: 0, vie: .5 }); if (fort) { eclat = Math.max(eclat, .25); etincelles(X, Y, 10, ['#fff', '#9fd0ff']); } }
  function victoire() { if (g.commun === 'defaite') { son('defaite'); return; } son('victoire'); fete = 14; }
  function artifice() { const X = al(120, 880), Y = al(90, 380), C = [['#ffc94d', '#fff6dc'], ['#ff6a5a', '#ffd0a0'], ['#7fc4ff', '#fff'], ['#8ee6a0', '#fff6dc'], [couleur(g.vainqueur), '#ffc94d']][Math.floor(al(0, 5))]; son('artifice'); dans(330, () => { plus(60, i => { const a = i / 60 * TAU, v = al(140, 260); return { k: 'etincelle', x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 130, vie: al(.9, 1.6), s: al(3, 6), c: C[i % 2] }; }); P.push({ k: 'anneau', x: X, y: Y, r: 90, s: 5, c: C[0], age: 0, vie: .5 }); }); }

  // Compare deux états du jeu et joue ce qui s'est passé. Renvoie le délai avant de changer les nombres sur la carte.
  function jouer(a, b) {
    g = b; if (!b.carte) return 0; accrocher(); if (carte !== b.carte.id) preparer(); reveiller();
    if (!a?.carte || a.carte.id !== b.carte.id || a.phase === 'salon') { son('tour'); return 0; }
    if (b.phase === 'fin' && a.phase !== 'fin') dans(a.dernier?.id !== b.dernier?.id ? 1500 : 100, victoire);
    if (b.dernier && b.dernier.id !== a.dernier?.id) { bataille(b.dernier); b.joueurs.forEach((p, k) => { if (p.mort && !a.joueurs[k].mort) dans(1500, () => son('elimine')); }); return CALME ? 0 : 620; }
    const mien = !telephone || b.tour === b.moi || a.tour === b.moi;
    if (b.nuitEvt && b.nuitEvt.id !== a.nuitEvt?.id && b.saison > 1) { nuit(b.nuitEvt); if (b.frappe !== a.frappe) dans(2600, () => eruption(a.feu)); if (!telephone || b.tour === b.moi) dans(2400, () => son('tour')); return CALME ? 0 : 1300; }
    if (b.evt && b.evt.id !== a.evt?.id) cour(b.evt, n => mien && son(n));
    if (b.frappe !== a.frappe) eruption(a.feu); else {
      const h = b.fiefs.map((f, i) => f.o === a.fiefs[i].o ? f.t - a.fiefs[i].t : 0), haut = h.flatMap((v, i) => v > 0 ? [i] : []), bas = h.flatMap((v, i) => v < 0 ? [i] : []);
      if (bas.length === 1 && haut.length === 1) { if (mien) son('marche'); const t = marche(bas[0], haut[0], couleur(b.fiefs[haut[0]].o), Math.min(9, h[haut[0]] + 1)); dans(t, () => texte(F(haut[0]).x, F(haut[0]).y - 18, '+' + h[haut[0]], '#b8f08a')); }
      else for (const i of haut) { const f = F(i), c = couleur(b.fiefs[i].o); P.push({ k: 'rayon', x: f.x, y: f.y + 16, c: '#ffe08a', age: 0, vie: .9 }, { k: 'anneau', x: f.x, y: f.y, r: 52, s: 8, c, age: 0, vie: .6 }); etincelles(f.x, f.y, 10, ['#ffe9a8', '#ffc94d']); texte(f.x, f.y - 18, '+' + h[i], '#b8f08a'); if (mien) son('pose'); }
    }
    if (b.lots > a.lots && mien) son('cartes');
    if (b.fermees.join() !== a.fermees.join()) { if (!telephone) son('tonnerre'); orages = lieuxOrage(); orages.forEach(([X, Y], i) => dans(i * 160, () => foudre(X, Y, true))); }
    if (a.tour !== b.tour && (!telephone || b.tour === b.moi)) son('tour'); return 0;
  }

  // ---------- Vie de la carte ----------
  const lieuxOrage = () => g.fermees.map(r => { const p = g.carte.ponts?.[r]; if (p) return [p.x, p.y]; const [a, b] = g.carte.routes[r].map(F); return [(a.x + b.x) / 2, (a.y + b.y) / 2]; });
  function preparer() {
    carte = g.carte.id; navires = []; oiseaux = []; nuages = []; orages = lieuxOrage(); if (!ambiance || CALME) return;
    images ??= { clair: [0, 1, 2].map(() => nuageImage('255,255,255')), sombre: nuageImage('24,34,48', 12) };
    const svg = el.querySelector('svg'), terre = el.querySelector('.terre-entiere'), pt = svg.createSVGPoint(), mouille = (X, Y) => { pt.x = X; pt.y = Y; try { return !terre.isPointInFill(pt); } catch { return false; } };
    const trajet = f => { const p = Array.from({ length: 121 }, (_, i) => f(i / 120)); let m = [0, 0]; for (let i = 0; i < 121;) { if (!mouille(...p[i])) { i++; continue; } let j = i; while (j < 121 && mouille(...p[j])) j++; if (j - i > m[1] - m[0]) m = [i, j]; i = j; } return p.slice(...m); };
    const l = g.carte.routes.length ? g.carte.routes.map(([a, b]) => { const A = F(a), B = F(b); return Math.abs(A.x - B.x) > 600 ? [] : trajet(t => [A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t]); }) : [0, .33, .66].map(o => trajet(t => [500 + Math.cos((t * .33 + o) * TAU) * 474, 350 + Math.sin((t * .33 + o) * TAU) * 326]));
    vague = themeDe(g)[2]; houle = []; for (let i = 0; i < 400 && houle.length < 46; i++) { const X = al(10, L - 40), Y = al(12, H - 12); if (mouille(X, Y) && mouille(X + 26, Y) && houle.every(q => Math.hypot(q[0] - X, q[1] - Y) > 44)) houle.push([X, Y, al(0, 6)]); }
    navires = g.carte.ponts ? [] : l.filter(p => p.length > 22).slice(0, 7).map(p => ({ p, t: Math.random(), s: Math.random() < .5 ? 1 : -1, v: al(8, 13) / Math.hypot(p.at(-1)[0] - p[0][0], p.at(-1)[1] - p[0][1]) }));
    oiseaux = g.monde === 'braise' ? [] : Array.from({ length: 6 }, (_, i) => ({ x: al(0, L), y: al(40, H - 40), v: al(16, 28), f: al(0, 6), s: al(4, 7) }));
    nuages = Array.from({ length: 5 }, (_, i) => ({ x: al(-200, L), y: al(-40, H - 60), v: al(5, 12), s: al(1, 1.9), i: i % 3 }));
  }
  // La nuit : lune rousse, brume basse, feux follets et chauves-souris.
  function veiller(d, t) {
    const l = x.createRadialGradient(905, 74, 0, 905, 74, 150); l.addColorStop(0, '#ff9a6a'); l.addColorStop(.2, '#f0764f'); l.addColorStop(.215, '#f0764f55'); l.addColorStop(1, '#f0764f00'); x.globalAlpha = .9; x.fillStyle = l; x.fillRect(740, -90, 340, 330);
    for (const i of g.tombes) if (Math.random() < d * 3) fumee(F(i).x, F(i).y + 14, 1, '#8fb04a', 22); if (qualite && Math.random() < d * 6) { const m = g.fiefs.flatMap((f, i) => f.o === MORTS ? [i] : []); if (m.length) { const f = F(m[Math.floor(al(0, m.length))]); plus(1, () => ({ x: f.x + al(-36, 36), y: f.y + al(-20, 28), vx: al(-8, 8), vy: al(-26, -8), vie: al(1, 2.2), s: al(1.500, 3), c: '#c9f06a' })); } }
    if (!qualite) return; for (const n of nuages) { n.x += n.v * d * 1.600; if (n.x > L + 60) { n.x = -480; n.y = al(-40, H - 60); } x.globalAlpha = .3; x.drawImage(images.clair[n.i], n.x, n.y, 260 * n.s, 150 * n.s); }
    x.fillStyle = '#05080f'; for (const o of oiseaux) { o.x += o.v * 1.900 * d; if (o.x > L + 30) { o.x = -30; o.y = al(40, H - 40); } const b = Math.sin(t * 13 + o.f) * o.s, Y = o.y + Math.sin(t * 2 + o.f) * 9; x.globalAlpha = .85; x.beginPath(); x.moveTo(o.x, Y + 2); x.quadraticCurveTo(o.x - o.s, Y - 2 - b, o.x - o.s * 2.200, Y - b * .4); x.quadraticCurveTo(o.x - o.s * 1.200, Y + 1, o.x, Y + 6); x.quadraticCurveTo(o.x + o.s * 1.200, Y + 1, o.x + o.s * 2.200, Y - b * .4); x.quadraticCurveTo(o.x + o.s, Y - 2 - b, o.x, Y + 2); x.fill(); }
  }
  function vivre(d, t) {
    if (royal(g) && g.trone >= 0) { // le trône luit, à la couleur de celui qui le tient
      const { x: X, y: Y } = F(g.trone), r = 92 + Math.sin(t * 1.6) * 10, l = x.createRadialGradient(X, Y, 6, X, Y, r), c = g.fiefs[g.trone].o < 0 ? '#ffd257' : couleur(g.fiefs[g.trone].o); l.addColorStop(0, '#ffe9a070'); l.addColorStop(.45, c + '45'); l.addColorStop(1, c + '00'); x.globalAlpha = 1; x.fillStyle = l; x.fillRect(X - 110, Y - 110, 220, 220);
      if (Math.random() < d * 7) plus(1, () => ({ x: X + al(-40, 40), y: Y + al(-10, 30), vx: al(-6, 6), vy: al(-34, -14), vie: al(1, 2.2), s: al(1.2, 2.8), c: '#ffe08a' }));
    }
    x.lineWidth = 2; x.lineCap = 'round'; x.strokeStyle = vague; for (const o of houle) { const a = Math.sin(t * .8 + o[2]); x.globalAlpha = .25 + .55 * Math.max(0, a); const X = o[0] + a * 9; x.beginPath(); x.moveTo(X, o[1]); x.quadraticCurveTo(X + 6, o[1] - 6, X + 13, o[1]); x.quadraticCurveTo(X + 20, o[1] + 5, X + 26, o[1]); x.stroke(); }
    if (g.carte.cratere) { const r = 78 + Math.sin(t * 1.8) * 9, l = x.createRadialGradient(500, 350, 8, 500, 350, r); l.addColorStop(0, '#ffd25790'); l.addColorStop(.5, '#ff7a2f55'); l.addColorStop(1, 'transparent'); x.globalAlpha = 1; x.fillStyle = l; x.fillRect(400, 250, 200, 200); }
    for (const n of navires) {
      n.t += n.v * d * n.s; if (n.t > 1 || n.t < 0) { n.s *= -1; n.t = Math.max(0, Math.min(1, n.t)); } const k = n.t * (n.p.length - 1), i = Math.floor(k), A = n.p[i], B = n.p[Math.min(i + 1, n.p.length - 1)], X = A[0] + (B[0] - A[0]) * (k - i), Y = A[1] + (B[1] - A[1]) * (k - i) + Math.sin(t * 2 + n.v * 99) * 1.3, z = (n.p.at(-1)[0] >= n.p[0][0] ? 1 : -1) * n.s;
      x.globalAlpha = Math.max(0, Math.min(1, n.t * 7, (1 - n.t) * 7)); x.save(); x.translate(X, Y); x.scale(z * .95, .95); x.rotate(Math.sin(t * 1.7 + n.v * 50) * .06); x.fillStyle = '#ffffff30'; x.beginPath(); x.ellipse(-9, 8, 17, 3, 0, 0, TAU); x.fill(); x.strokeStyle = '#1a1412'; x.lineWidth = 1.3; x.fillStyle = '#7a4a2a'; x.beginPath(); x.moveTo(-13, 2); x.lineTo(13, 2); x.quadraticCurveTo(10, 9, 5, 9); x.lineTo(-8, 9); x.quadraticCurveTo(-12, 8, -13, 2); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, 2); x.lineTo(0, -19); x.stroke(); x.fillStyle = '#fff3d6'; x.beginPath(); x.moveTo(1, -17); x.quadraticCurveTo(14, -9, 1, -1); x.fill(); x.stroke(); x.fillStyle = '#e9d5a6'; x.beginPath(); x.moveTo(-1, -14); x.quadraticCurveTo(-10, -6, -1, -1); x.fill(); x.stroke(); x.fillStyle = '#d2453a'; x.fillRect(0, -23, 7, 4); x.restore();
    }
    if (g.carte.cratere) { if (Math.random() < d * 14) plus(1, () => ({ x: 500 + al(-26, 26), y: 350 + al(-20, 20), vx: al(-14, 22), vy: al(-75, -30), vie: al(1, 2.4), s: al(1.2, 3), c: Math.random() < .5 ? '#ffd257' : '#ff7a2f' })); if (Math.random() < d * 3.5) fumee(502, 334, 1, '#4b4046', 27); for (const i of g.feu) if (Math.random() < d * 5) plus(1, () => ({ x: F(i).x + al(-32, 32), y: F(i).y + al(-22, 26), vx: al(-6, 10), vy: al(-42, -18), vie: al(.7, 1.5), s: al(1, 2.4), c: '#ff9a4a' })); }
    if (nocturne(g)) veiller(d, t); else if (qualite) {
      x.strokeStyle = '#f4f7f5'; x.lineWidth = 1.8; for (const o of oiseaux) { o.x += o.v * d; if (o.x > L + 30) { o.x = -30; o.y = al(40, H - 40); } const b = Math.sin(t * 6 + o.f) * o.s * .55; x.globalAlpha = .8; x.beginPath(); x.moveTo(o.x - o.s * 1.5, o.y - b); x.quadraticCurveTo(o.x - o.s * .5, o.y - o.s * .5, o.x, o.y); x.quadraticCurveTo(o.x + o.s * .5, o.y - o.s * .5, o.x + o.s * 1.5, o.y - b); x.stroke(); }
      for (const n of nuages) { n.x += n.v * d; if (n.x > L + 60) { n.x = -480; n.y = al(-40, H - 60); } x.globalAlpha = g.monde === 'braise' ? .13 : .2; x.drawImage(g.monde === 'braise' ? images.sombre : images.clair[n.i], n.x, n.y, 260 * n.s, 150 * n.s); }
    }
    for (const [X, Y] of orages) { x.globalAlpha = .75; x.drawImage(images.sombre, X - 75, Y - 92 + Math.sin(t + X) * 3, 150, 82); x.globalAlpha = .4; x.strokeStyle = '#bfe0ec'; x.lineWidth = 1.2; x.beginPath(); for (let i = 0; i < 13; i++) { const q = (t * 1.9 + i * .37) % 1, a = X - 38 + (i * 29) % 78 - q * 8, b = Y - 46 + q * 66; x.moveTo(a, b); x.lineTo(a - 2, b + 9); } x.stroke(); if (Math.random() < d * .045) { foudre(X, Y, false); son('tonnerreLoin'); } }
  }

  // ---------- Boucle ----------
  let larg = 0, haut = 0, dpr = 1;
  const accrocher = () => { if (!cv.isConnected) el.append(cv); };
  function image(ms) {
    if (document.hidden || !el.isConnected || !g) { tourne = false; return; }
    const brut = (ms - t0) / 1000, d = Math.max(0, Math.min(.05, brut)); t0 = ms; if (brut > .034 && brut < .5) { if (++lent > 90 && qualite) qualite = 0; } else lent = Math.max(0, lent - .5);
    accrocher(); const w = el.clientWidth, h = el.clientHeight, r = Math.min(devicePixelRatio || 1, qualite ? 1.5 : 1); if (w !== larg || h !== haut || r !== dpr) { larg = w; haut = h; dpr = r; cv.width = w * r; cv.height = h * r; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, cv.width, cv.height); if (!w || !h) { tourne = false; return; }
    const e = (couvre ? Math.max : Math.min)(w / L, h / H); x.setTransform(e * dpr, 0, 0, e * dpr, (w - L * e) / 2 * dpr, (h - H * e) / 2 * dpr);
    if (ambiance && !CALME) vivre(d, ms / 1000);
    if (fete > 0) { fete -= d; if (Math.random() < d * 2.6) artifice(); if (Math.random() < d * 12) plus(1, () => ({ k: 'confetti', x: al(0, L), y: -10, vx: al(-20, 20), vy: al(60, 130), g: 10, vie: al(4, 6), s: al(4, 7), r: al(0, 6), vr: al(-4, 4), c: ['#ffc94d', '#fff6dc', couleur(g.vainqueur)][Math.floor(al(0, 3))] })); }
    const l = P; P = []; for (const p of l) { p.age += d; if (p.age >= p.vie) continue; if (p.vx !== undefined) { p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d; } peindre(p); P.push(p); } if (P.length > 900) P.splice(0, P.length - 900);
    if (eclat > .01) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = eclat * .5; x.fillStyle = g.monde === 'braise' ? '#ff9a4a' : '#e6f4ff'; x.fillRect(0, 0, cv.width, cv.height); eclat *= .88; }
    if ((ambiance && !CALME) || P.length || fete > 0) requestAnimationFrame(image); else tourne = false;
  }
  function reveiller() { if (tourne || document.hidden) return; tourne = true; t0 = performance.now(); requestAnimationFrame(image); }
  document.addEventListener('visibilitychange', reveiller);
  return { jouer, regarder(b) { g = b; accrocher(); if (carte !== b.carte.id) preparer(); reveiller(); } };
}

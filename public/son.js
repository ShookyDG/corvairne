// Musique d'ambiance et bruitages. La musique est public/musique.mp3, tous les bruitages sont fabriqués par le code.
const FONDU = 5; // secondes de fondu entre la fin et le début du morceau
let ac, maitre, busMusique, busEffets, echo, blanc, pistes = null, voulu = false, prefs = { m: .5, e: .8, muet: false };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem('son') || '{}') }; } catch { /* stockage bloqué */ }
const garder = () => { try { localStorage.setItem('son', JSON.stringify(prefs)); } catch { /* idem */ } };
export const enMarche = () => ac?.state === 'running';
function creer() {
  ac = new AudioContext(); maitre = ac.createGain(); maitre.connect(ac.destination); busMusique = ac.createGain(); busMusique.connect(maitre); busEffets = ac.createGain(); busEffets.connect(maitre);
  blanc = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = blanc.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const salle = ac.createBuffer(2, ac.sampleRate * 1.8, ac.sampleRate); for (const c of [0, 1]) { const s = salle.getChannelData(c); for (let i = 0; i < s.length; i++) s[i] = (Math.random() * 2 - 1) * (1 - i / s.length) ** 3; }
  echo = ac.createConvolver(); echo.buffer = salle; const g = ac.createGain(); g.gain.value = .22; echo.connect(g).connect(busEffets); appliquer(); ac.onstatechange = () => majBouton();
}
function appliquer() { if (!ac) return; const t = ac.currentTime; maitre.gain.setTargetAtTime(prefs.muet ? 0 : 1, t, .08); busMusique.gain.setTargetAtTime(prefs.m ** 1.6, t, .15); busEffets.gain.setTargetAtTime(prefs.e ** 1.3, t, .05); }
function reveil() { try { if (!ac) creer(); ac.resume().then(() => { if (voulu) lancerMusique(); majBouton(); }).catch(() => {}); } catch { /* pas de son sur cet appareil */ } }
addEventListener('pointerdown', reveil); addEventListener('keydown', reveil);
document.addEventListener('visibilitychange', () => { if (pistes) for (const p of pistes) if (document.hidden) { p.reprendre = !p.a.paused; p.a.pause(); } else if (p.reprendre) p.a.play().catch(() => {}); });

let charge = false;
async function lancerMusique() {
  if (pistes || charge || !enMarche()) return; charge = true;
  let source = '/musique.mp3'; try { const r = await fetch(source); if (!r.ok) throw 0; source = URL.createObjectURL(await r.blob()); } catch { /* lecture directe */ }
  pistes = [0, 1].map(() => { const a = new Audio(source), g = ac.createGain(); a.preload = 'auto'; g.gain.value = 0; ac.createMediaElementSource(a).connect(g).connect(busMusique); return { a, g }; });
  const jouer = (i, montee) => {
    const p = pistes[i], q = pistes[1 - i], t = ac.currentTime; p.a.currentTime = 0; p.a.play().catch(() => {}); p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(0, t); p.g.gain.linearRampToValueAtTime(1, t + montee); let fait = false;
    p.a.ontimeupdate = () => { if (fait || !p.a.duration || p.a.currentTime < p.a.duration - FONDU) return; fait = true; const u = ac.currentTime; p.g.gain.setValueAtTime(1, u); p.g.gain.linearRampToValueAtTime(0, u + FONDU - .3); jouer(1 - i, FONDU - 1); };
    p.a.onended = () => { if (!fait) { fait = true; jouer(1 - i, .5); } }; q.g.gain.setValueAtTime(q.g.gain.value, t);
  };
  jouer(0, 2.5);
}
export function musique() { voulu = true; reveil(); }
// Baisse la musique pendant un moment fort.
function baisser(d) { if (!ac || !pistes) return; const t = ac.currentTime, v = prefs.m ** 1.6, g = busMusique.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v * .45, t, .08); g.setTargetAtTime(v, t + d, .6); }

// ---------- Briques sonores ----------
const env = (t, d, v, att = .008) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(d, att + .02)); g.connect(busEffets); g.connect(echo); return g; };
function note(f, t, d, { type = 'triangle', v = .16, f2 = f, att } = {}) { const o = ac.createOscillator(), a = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f2, a + d); o.connect(env(a, d, v, att)); o.start(a); o.stop(a + d + .05); }
function souffle(t, d, { filtre = 'bandpass', f = 1000, f2 = f, q = 1, v = .3, att } = {}) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.currentTime + t; s.buffer = blanc; s.loop = true; b.type = filtre; b.Q.value = q; b.frequency.setValueAtTime(f, a); b.frequency.exponentialRampToValueAtTime(f2, a + d); s.connect(b).connect(env(a, d, v, att)); s.start(a, Math.random()); s.stop(a + d + .05); }
const tambour = (t, v = .6, f = 88) => { note(f, t, .32, { type: 'sine', v, f2: 40 }); souffle(t, .07, { filtre: 'lowpass', f: 900, v: v * .4 }); };
const epee = (t, v = .1) => { const b = 1700 + Math.random() * 900; for (const m of [1, 1.51, 2.27, 2.93]) note(b * m, t, .16 + Math.random() * .22, { type: 'square', v: v * .22 / m, f2: b * m * .985 }); souffle(t, .05, { filtre: 'highpass', f: 4500, v: v * 1.4 }); };
const cor = (f, t, d, v = .1) => { for (const [m, k] of [[1, 1], [2, .45], [3, .22], [1.004, .7]]) note(f * m, t, d, { type: 'sawtooth', v: v * k * .5, att: .07 }); };
const pas = (t, v = .16) => souffle(t, .07, { filtre: 'lowpass', f: 420, f2: 160, v });
const SONS = {
  ambition: () => { baisser(2.5); [[294, 0], [370, .16], [440, .32], [587, .5]].forEach(([f, t]) => { cor(f, t, t === .5 ? 1.3 : .26, .13); note(f * 2, t, .5, { type: 'sine', v: .07 }); }); tambour(0, .5); tambour(.5, .6); },
  espion: () => { souffle(0, .5, { f: 1800, f2: 500, q: 4, v: .16, att: .12 }); [466, 440, 370].forEach((f, i) => note(f, .1 + i * .16, .5, { type: 'sine', v: .09, f2: f * .97 })); },
  batir: () => { for (const t of [0, .2, .4]) { note(1250, t, .12, { type: 'square', v: .03, f2: 900 }); tambour(t, .35, 140); } cor(294, .55, .7, .1); },
  glas: () => { baisser(3); for (const t of [0, 1.1]) for (const [m, k] of [[1, 1], [2.02, .6], [2.76, .45], [4.1, .2]]) note(147 * m, t, 2.4 / m ** .5, { type: 'sine', v: .2 * k }); },
  horde: () => { for (let i = 0; i < 5; i++) { const f = 70 + Math.random() * 45; note(f, i * .22, .9, { type: 'sawtooth', v: .06, f2: f * .7, att: .2 }); } souffle(0, 1.6, { f: 300, f2: 180, q: 2, v: .16, att: .4 }); },
  defaite: () => { baisser(4); [[196, 0], [185, .5], [165, 1], [123, 1.6]].forEach(([f, t]) => cor(f, t, t === 1.6 ? 2.4 : .5, .13)); tambour(1.6, .7, 55); },
  clic: () => note(620, 0, .05, { v: .07, f2: 480 }),
  choix: () => { note(520, 0, .09, { v: .09 }); note(780, .06, .14, { v: .09 }); },
  pose: () => { tambour(0, .32, 120); for (const t of [.09, .16, .24]) pas(t); note(660, .05, .22, { v: .05 }); },
  marche: () => { for (let i = 0; i < 7; i++) pas(i * .085, .2); },
  des: () => { for (let i = 0; i < 11; i++) souffle(i * .055 + Math.random() * .03, .035, { f: 1700 + Math.random() * 1600, q: 5, v: .8 * (1 - i / 15) }); },
  fleches: () => { for (let i = 0; i < 4; i++) souffle(i * .05, .24, { f: 2600, f2: 700, q: 3, v: .16 }); },
  choc: () => { tambour(0, .55); for (let i = 0; i < 6; i++) epee(i * .085 + Math.random() * .04, .12); souffle(.02, .5, { filtre: 'lowpass', f: 700, f2: 150, v: .22 }); },
  conquete: () => { baisser(1.6); tambour(0, .6); tambour(.2, .5); [[262, 0], [330, .14], [392, .28], [523, .42]].forEach(([f, t]) => cor(f, t, t > .4 ? .9 : .24, .13)); souffle(.4, .9, { f: 900, f2: 1300, q: .6, v: .07, att: .25 }); },
  repousse: () => { cor(196, 0, .3, .1); cor(147, .22, .55, .1); tambour(.05, .4); },
  tour: () => { cor(294, 0, .28, .11); cor(440, .22, .7, .12); },
  attaque: () => { for (const t of [0, .18, .36]) tambour(t, .6); cor(220, .1, .5, .1); },
  cartes: () => { for (let i = 0; i < 3; i++) souffle(i * .08, .09, { filtre: 'highpass', f: 2600, v: .16 }); [784, 988, 1175, 1568].forEach((f, i) => note(f, .22 + i * .07, .5, { type: 'sine', v: .09 })); },
  tonnerre: () => { souffle(0, .1, { filtre: 'highpass', f: 1800, v: .22 }); souffle(.05, 1.8, { filtre: 'lowpass', f: 420, f2: 60, v: .5, att: .05 }); },
  tonnerreLoin: () => souffle(0, 2.2, { filtre: 'lowpass', f: 170, f2: 50, v: .2, att: .35 }),
  eruption: () => { baisser(2.2); note(58, 0, 2, { type: 'sine', v: .55, f2: 28 }); souffle(0, 2.3, { filtre: 'lowpass', f: 800, f2: 70, v: .6, att: .04 }); for (let i = 0; i < 9; i++) souffle(.3 + Math.random() * 1.2, .08, { f: 500 + Math.random() * 900, q: 2, v: .3 }); },
  elimine: () => { baisser(2); [392, 349, 311, 262].forEach((f, i) => cor(f, i * .26, i === 3 ? 1.3 : .32, .11)); tambour(1, .7, 60); },
  victoire: () => { baisser(4); [[392, 0], [392, .16], [392, .32], [523, .48], [659, .8], [784, 1.12], [1047, 1.5]].forEach(([f, t]) => { cor(f / 2, t, t === 1.5 ? 2 : .36, .13); note(f, t, .6, { v: .08 }); }); for (const t of [0, .48, 1.12, 1.5, 1.7, 1.9]) tambour(t, .6); },
  artifice: () => { souffle(0, .35, { f: 700, f2: 2600, q: 4, v: .05 }); souffle(.36, .6, { filtre: 'lowpass', f: 1500, f2: 200, v: .22 }); },
};
export function son(n) { if (enMarche() && !prefs.muet && !document.hidden) SONS[n]?.(); }

// ---------- Bouton et réglages ----------
let bouton, panneau, avecMusique = false, vuBouton = '';
const HP = o => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="${o ? 'M16 8q3 4 0 8M18.500 5q6 7 0 14' : 'M16 9l6 6M22 9l-6 6'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
function majBouton() { if (!bouton) return; const attend = avecMusique && !enMarche(), etat = attend + ',' + prefs.muet; if (etat === vuBouton) return; vuBouton = etat; bouton.innerHTML = HP(!prefs.muet && !attend) + (attend ? '<span>Lancer la musique</span>' : ''); bouton.setAttribute('aria-label', attend ? 'Lancer la musique' : 'Réglages du son'); bouton.classList.toggle('appel', attend); }
export function reglagesSon({ musique: m = false, pleinEcran = false } = {}) {
  avecMusique = m; const b = document.createElement('div'); b.className = 'son';
  b.innerHTML = `<div class="panneau" hidden>${m ? '<label>Musique<input type="range" min="0" max="1" step=".05" data-p="m"></label>' : ''}<label>Bruitages<input type="range" min="0" max="1" step=".05" data-p="e"></label><button data-muet></button></div><div class="son-barre">${pleinEcran && document.documentElement.requestFullscreen ? '<button data-plein aria-label="Plein écran"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.400"/></svg></button>' : ''}<button class="son-bouton"></button></div>`;
  document.body.append(b); bouton = b.querySelector('.son-bouton'); panneau = b.querySelector('.panneau'); const mu = b.querySelector('[data-muet]'), texte = () => mu.textContent = prefs.muet ? 'Remettre le son' : 'Couper le son'; texte();
  let appel = false; bouton.onpointerdown = () => appel = bouton.classList.contains('appel'); bouton.onclick = () => { if (appel) { appel = false; return; } panneau.hidden = !panneau.hidden; };
  b.querySelectorAll('[data-p]').forEach(i => { i.value = prefs[i.dataset.p]; i.oninput = () => { prefs[i.dataset.p] = +i.value; appliquer(); garder(); }; i.onchange = () => son('choix'); });
  mu.onclick = () => { prefs.muet = !prefs.muet; appliquer(); garder(); texte(); majBouton(); };
  b.querySelector('[data-plein]')?.addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); });
  addEventListener('pointerdown', e => { if (!b.contains(e.target)) panneau.hidden = true; }); if (m) musique(); majBouton();
}

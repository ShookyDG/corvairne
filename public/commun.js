export const $ = s => document.querySelector(s);
export const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const codeURL = () => (new URLSearchParams(location.search).get('c') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

// Connexion qui se rétablit toute seule (téléphone verrouillé, wifi perdu…)
export function connecter(code, { ouvert, recu, etat }) {
  let ws, essai = 0, fini = false, minuteur;
  const aller = () => {
    clearTimeout(minuteur);
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${code}`);
    ws.onopen = () => { essai = 0; etat?.(true); ouvert?.(); };
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'absente') fini = true; recu(m); };
    ws.onclose = () => { if (fini) return; etat?.(false); minuteur = setTimeout(aller, Math.min(5000, 500 * 2 ** essai++)); };
  };
  aller();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ws.readyState > 1 && !fini) { essai = 0; aller(); } });
  return m => ws.readyState === 1 && ws.send(JSON.stringify(m));
}

// ---------- Bruitages, fabriqués par le code ----------
let ac, muet = false; try { muet = localStorage.getItem('muet') === '1'; } catch { /* stockage bloqué */ }
const reveil = () => { try { ac ??= new AudioContext(); ac.resume(); } catch { /* pas de son */ } };
addEventListener('pointerdown', reveil);
export const estMuet = () => muet;
export const basculerSon = () => { muet = !muet; try { localStorage.setItem('muet', muet ? '1' : '0'); } catch { /* idem */ } return muet; };
function note(f, t, d, type = 'triangle', v = .16, f2 = f) { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .012); g.gain.exponentialRampToValueAtTime(.0008, a + d); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + d); }
const SONS = {
  pose: () => note(330, 0, .09, 'triangle', .12, 220),
  tour: () => [392, 523, 659].forEach((f, i) => note(f, i * .11, .4)),
  assaut: () => [0, .16, .32].forEach(t => note(95, t, .22, 'sine', .5, 45)),
  gagne: () => [523, 659, 784].forEach((f, i) => note(f, i * .08, .35, 'triangle', .14)),
  perdu: () => [330, 262, 196].forEach((f, i) => note(f, i * .12, .35, 'triangle', .14)),
  serment: () => [587, 740, 880, 1175].forEach((f, i) => note(f, i * .09, .6, 'sine', .13)),
  fin: () => [392, 392, 523, 659, 784, 1047].forEach((f, i) => note(f, i * .17, .7, 'triangle', .15)),
};
export function son(n) { if (!muet && ac?.state === 'running') SONS[n]?.(); }

// Compare deux états pour jouer les bons sons.
export function sonner(a, b) {
  if (!a || !b.carte) return;
  if (a.phase !== b.phase) return son(b.phase === 'fin' ? 'fin' : 'tour');
  if (b.dernier && b.dernier.id !== a.dernier?.id) return son(b.dernier.gagne ? 'gagne' : b.dernier.pa > b.dernier.pd ? 'perdu' : 'assaut');
  if (b.lots > a.lots) return son('serment');
  if (a.tour !== b.tour) return son('tour');
  if (a.fiefs.some((f, i) => f.t < b.fiefs[i].t)) son('pose');
}

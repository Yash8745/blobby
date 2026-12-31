import { T, W, H, SX, RINGY, YEARS, END, era } from './run.js';
import { y1962, y1972, y1985, y2014, loaded } from './flat.js';
import { y1997, y2005 } from './solid.js';
const cv = document.querySelector('#c'), q = cv.getContext('2d'), B = document.createElement('canvas'); B.width = W; B.height = H; const b = B.getContext('2d');
const fr = document.createElement('iframe'); fr.src = '../../ten-words/game/index.html?rec'; document.body.append(fr); await new Promise((r) => { fr.onload = r; }); while (!fr.contentWindow.scene) await new Promise((r) => setTimeout(r, 50));
const G = fr.contentWindow.scene, on = Object.fromEntries(G.WORDS.map((w) => [w, 1])); G.resize(W, H); const shot = fr.contentDocument.querySelector('canvas');
function y2026(c, t) { G.draw(t - 35 + 4.5, on, {}, Math.sin((t - 35) * 1.1) * 1.6); c.drawImage(shot, 0, 0, W, H); }
const DRAW = [y1962, y1972, y1985, y1997, y2005, y2014, y2026];
const ST = [['Courier New', '#d9ffe9'], ['Courier New', '#ffffff'], ['Schibsted', '#f8b800'], ['Schibsted', '#ffd96a'], ['Schibsted', '#ffffff'], ['Schibsted', '#ffffff'], ['Schibsted', '#ffffff']];
document.fonts.add(await new FontFace('Schibsted', 'url(lib/SchibstedGrotesk.ttf)', { weight: '400 900' }).load()); await loaded;
function frame(t) {
  const e = era(t), u = e ? (t - T[e]) / 0.5 : 9; q.globalAlpha = 1;
  if (u < 1) { DRAW[e - 1](q, t); b.save(); DRAW[e](b, t); b.restore(); const r = 60 + 2000 * u ** 2.2; q.save(); q.beginPath(); q.arc(SX, RINGY, r, 0, 7); q.clip(); q.drawImage(B, 0, 0); q.restore(); q.lineWidth = 34 * (1 - u) + 8; q.strokeStyle = '#fff'; q.beginPath(); q.arc(SX, RINGY, r, 0, 7); q.stroke(); q.lineWidth = 12; q.strokeStyle = '#ffd23f'; q.beginPath(); q.arc(SX, RINGY, r + 24, 0, 7); q.stroke(); }
  else { q.save(); DRAW[e](q, t); q.restore(); }
}
window.render = (t) => { frame(t); return cv.toDataURL('image/jpeg', 0.93); };
window.ready = true;
if (!new URLSearchParams(location.search).has('rec')) { const t0 = performance.now(); (function go(n) { frame(((n - t0) / 1000) % END); requestAnimationFrame(go); })(t0); }

import { draw, resize, cut, lake, SPEED } from './main.js';
import { WORDS } from './materials.js';
import { LOW } from './world.js';
const NAMES = ['Procedural noise', 'Normal maps', 'Ambient occlusion', 'Environment map', 'Soft shadows', 'Planar reflection', 'Subsurface scattering', 'Particles', 'Motion blur', 'Color grade'];
window.scene = { draw, resize, cut, lake, SPEED, WORDS };
if (new URLSearchParams(location.search).has('rec')) document.body.classList.add('rec');
else {
  const goal = Object.fromEntries(WORDS.map((w) => [w, 1])), now = { ...goal }, ui = document.querySelector('#ui');
  const all = document.createElement('button'); all.textContent = 'All off'; const buttons = WORDS.map((w, i) => {
    const b = document.createElement('button'); b.textContent = NAMES[i]; b.onclick = () => { goal[w] = 1 - goal[w]; sync(); }; ui.append(b); return b; });
  ui.append(all); const sync = () => { buttons.forEach((b, i) => b.setAttribute('aria-pressed', goal[WORDS[i]] === 1)); all.textContent = WORDS.some((w) => goal[w]) ? 'All off' : 'All on'; };
  all.onclick = () => { const v = WORDS.some((w) => goal[w]) ? 0 : 1; for (const w of WORDS) goal[w] = v; sync(); }; sync();
  let steer = 0, want = 0, t = 3, last = performance.now(), scale = LOW ? 0.9 : 0.75, slow = 0; const keys = new Set();
  const fit = () => resize(Math.max(2, innerWidth * Math.min(devicePixelRatio, 1.5) * scale | 0), Math.max(2, innerHeight * Math.min(devicePixelRatio, 1.5) * scale | 0)); fit(); addEventListener('resize', fit);
  addEventListener('keydown', (e) => keys.add(e.key)); addEventListener('keyup', (e) => keys.delete(e.key));
  const c = document.querySelector('canvas'); c.onpointermove = (e) => { if (e.buttons) want = (e.clientX / innerWidth - 0.5) * 7; };
  (function frame(ms) {
    const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; t += dt;
    if (keys.has('ArrowLeft') || keys.has('a')) want -= dt * 7; if (keys.has('ArrowRight') || keys.has('d')) want += dt * 7; want = Math.max(-3, Math.min(3, want)); steer += (want - steer) * dt * 4;
    for (const w of WORDS) now[w] += (goal[w] - now[w]) * Math.min(1, dt * 8);
    if (t * SPEED > 1500) { t = 3; cut(); } // the lake comes round once a run
    draw(t, now, {}, steer); slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && scale > 0.3) { scale *= 0.8; slow = 0; fit(); }
    else if (slow > 90 && !LOW && !new URLSearchParams(location.search).has('high')) location.search = '?low'; // still slow: the light version
    requestAnimationFrame(frame);
  })(last);
}

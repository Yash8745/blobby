import * as THREE from '../../ten-words/game/lib/three.module.js';
import { C, mat, cyl, shell, SHELL, handles, slime } from './parts.js';
import { concrete, Debris } from './ground.js';
import { phase, hits, cam, look, open, TAU } from './story.js';
const cv = document.querySelector('#c'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); R.setSize(1080, 1920, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.92;
const S = new THREE.Scene(), K = new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 200);
{ // sky and light: a bright morning on a building site
  const q = document.createElement('canvas'); q.width = 16; q.height = 512; const x = q.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#2f9be0'); g.addColorStop(0.55, '#a7dcf5'); g.addColorStop(1, '#ffe7b8'); x.fillStyle = g; x.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(q); t.colorSpace = THREE.SRGBColorSpace; S.background = t;
  const e = new THREE.Scene(); const room = new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x9fc4dd, side: THREE.BackSide })); e.add(room);
  for (const [px, py, pz, w, h, c] of [[-14, 10, 12, 8, 22, 0xffffff], [14, 6, 14, 4, 24, 0xfff0d0], [0, 19, 4, 30, 1, 0xffffff], [0, -19, 0, 40, 1, 0x8a7458]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1), new THREE.MeshBasicMaterial({ color: c })); b.material.color.multiplyScalar(c === 0xffffff ? 5 : 1.5); b.position.set(px, py, pz); e.add(b); }
  S.environment = new THREE.PMREMGenerator(R).fromScene(e, 0.03).texture; S.environmentIntensity = 0.55; }
const sun = new THREE.DirectionalLight(0xfff1d6, 2.6); sun.position.set(-7, 16, 13); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 14, bottom: -12, near: 1, far: 50 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; S.add(sun, new THREE.HemisphereLight(0xcfeaff, 0xb99a70, 0.35));
const M = new THREE.Group(); S.add(M);
const back = shell(SHELL, false), front = shell(SHELL, true); M.add(back, front, handles());
// motor: coils stay, the rotor and its gear spin
const coil = new THREE.Group(); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 10, 24), mat.copper); c.scale.y = 2.4; c.position.set(s * (1.28 - 0.0 * i), 8.15, -0.55 + i * 0.09); c.rotation.y = s * 0.5; c.castShadow = true; coil.add(c); } M.add(coil);
const rotor = new THREE.Group(); { const c = cyl(0.72, 1.7, mat.steel, 12); rotor.add(c); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.55, 0.12), i % 2 ? mat.copper : mat.dark); b.position.set(Math.cos(i * TAU / 12) * 0.74, 0, Math.sin(i * TAU / 12) * 0.74); rotor.add(b); } const a = cyl(0.16, 3.0, mat.steel); a.position.y = -0.5; rotor.add(a); } rotor.position.y = 8.15; M.add(rotor);
// crank, rod, piston, hammer, chisel
const CY = 5.85, RR = 0.72, L = 1.75, crank = new THREE.Group(); { const d = cyl(1.12, 0.26, mat.steel, 40); d.rotation.x = Math.PI / 2; crank.add(d); const w = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.3, 30, 1, false, 0, Math.PI), mat.copper); w.rotation.x = Math.PI / 2; w.rotation.y = Math.PI; crank.add(w); const p = cyl(0.17, 0.75, mat.dark); p.rotation.x = Math.PI / 2; p.position.set(0, RR, 0.35); crank.add(p); } crank.position.set(0, CY, -0.35); M.add(crank);
const rod = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, L, 0.16), mat.dark); rod.add(b); for (const s of [1, -1]) { const e = cyl(0.27, 0.2, mat.steel); e.rotation.x = Math.PI / 2; e.position.y = s * L / 2; rod.add(e); } } M.add(rod);
const piston = new THREE.Group(); { const p = cyl(0.98, 0.72, mat.steel); piston.add(p); for (const y of [-0.2, 0.05]) { const r = cyl(0.995, 0.07, mat.dark); r.position.y = y; piston.add(r); } const k = cyl(0.3, 0.5, mat.steel); k.position.y = 0.5; piston.add(k); } M.add(piston);
const ram = new THREE.Group(); { const b = cyl(0.98, 1.0, mat.brass); ram.add(b); const n = cyl(0.46, 0.5, mat.brass, 48, 0.8); n.position.y = -0.72; ram.add(n); for (const y of [0.25, -0.2]) { const r = cyl(0.995, 0.06, mat.dark); r.position.y = y; ram.add(r); } } M.add(ram);
const chisel = new THREE.Group(); { const a = cyl(0.4, 2.9, mat.steel); a.position.y = -1.25; const b = cyl(0.05, 1.7, mat.steel, 4, 0.42); b.position.y = -3.55; const c = cyl(0.62, 0.3, mat.dark); c.position.y = -1.78; chisel.add(a, b, c); } M.add(chisel);
const blob = slime(); M.add(blob);
const slab = concrete(); S.add(slab.group); const bits = new Debris(S);
const ps = (f) => { const a = TAU * (f - 0.25), s = Math.sin(a) * RR, c = Math.cos(a) * RR; return { a, s, c, y: CY + c - Math.sqrt(L * L - s * s) }; };
const RAMLO = 1.67, up = (f) => (f < 0.62 ? Math.sin(Math.PI / 2 * f / 0.62) ** 2 : f < 0.66 ? 1 : 1 - ((f - 0.66) / 0.34) ** 2);
function pose(t) {
  const F = phase(t), f = F - Math.floor(F), P = ps(f), since = t - hits.last(t), next = hits.last(t);
  crank.rotation.z = -P.a; rod.position.set(-0 + P.s / 2 * 1, (CY + P.c + P.y) / 2, 0.12); rod.rotation.z = Math.atan2(-P.s, -(P.y - (CY + P.c))) ; piston.position.y = P.y; rotor.rotation.y = F * TAU * 2;
  const pb = P.y - 0.36, rt = RAMLO + 1.02 * up(f); ram.position.y = rt - 0.5; const gap = Math.max(0.2, pb - rt);
  const kick = next > 0 ? Math.exp(-since * 16) : 0; chisel.position.y = -0.18 * kick; M.position.y = 0.10 * Math.exp(-since * 9) * Math.sin(since * 40) * (next > 0 ? 1 : 0); M.rotation.z = 0.006 * Math.sin(since * 47) * Math.exp(-since * 8);
  blob.position.y = rt + gap / 2; const wob = Math.exp(-since * 5); blob.shape(0.955, gap * 0.985, wob); const L0 = look(t, f, gap); blob.look(L0.name, L0.dx); blob.face.position.set(0, 0, 1.0); const z = Math.min(1.12, 0.62 + gap * 0.3); blob.face.scale.set(z, Math.min(z, gap * 1.15), 1);
  const o = open(t); front.position.set(o * 7.5, o * 1.5, o * 3); front.rotation.y = o * 1.6; front.visible = o < 0.98; blob.face.visible = o > 0.25;
  slab.crack(hits.count(t), since); bits.at(t, hits);
  const c = cam(t), sh = 0.10 * kick * c.shake; K.fov = c.fov; K.position.set(c.x + sh * Math.sin(t * 91), c.y + sh * Math.cos(t * 77), c.z); K.lookAt(c.tx, c.ty, 0); K.updateProjectionMatrix();
}
const acc = document.createElement('canvas'); acc.width = 1080; acc.height = 1920; const q = acc.getContext('2d');
const TAGS = [[6.6, 9.2, 'MOTOR', 0, 7.35, 0.8, -1], [8.3, 11.5, 'PISTON', 0, null, 1, 1], [14.75, 17.7, 'PISTON', 0, null, 1, 1], [15.4, 17.7, 'AIR = ME', 0, 'b', 1, -1], [16.0, 17.7, 'HAMMER', 0, 'r', 1, -1]], V = new THREE.Vector3();
function tags(t) { for (const [a, b, text, x, y, z, side] of TAGS) { if (t < a || t >= b) continue; const wy = y === null ? piston.position.y : y === 'b' ? blob.position.y : y === 'r' ? ram.position.y : y; V.set(x + side * 0.55, wy + M.position.y, z * 0.9).project(K); const px = (V.x + 1) * 540, py = (1 - V.y) * 960, ly = py < 440 ? Math.max(py + 90, 410) : py - 70, u = Math.min(1, (t - a) / 0.14), s = 1.3 - 0.3 * u; q.globalAlpha = 1; q.font = '900 52px "Schibsted"'; const w = q.measureText(text).width + 40, bx = side > 0 ? Math.min(1050 - w, px + 90) : Math.max(30, px - 90 - w);
  q.strokeStyle = '#fff'; q.lineWidth = 8; q.beginPath(); q.moveTo(px, py); q.lineTo(side > 0 ? bx : bx + w, ly); q.stroke(); q.fillStyle = '#fff'; q.beginPath(); q.arc(px, py, 13, 0, 7); q.fill(); q.save(); q.translate(bx + w / 2, ly); q.scale(s, s); q.fillStyle = '#14121c'; q.strokeStyle = '#fff'; q.lineWidth = 6; q.beginPath(); q.rect(-w / 2, -40, w, 80); q.fill(); q.stroke(); q.fillStyle = y === 'b' ? '#ffd23f' : '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, 0, 4); q.restore(); } }
const font = new FontFace('Schibsted', 'url(lib/SchibstedGrotesk.ttf)', { weight: '400 900' }); document.fonts.add(await font.load());
window.render = (t) => { const fast = phase(t + 1 / 60) - phase(t) > 0.1, n = fast ? 8 : 1; for (let i = 0; i < n; i++) { pose(t + i / n / 30); R.render(S, K); q.globalAlpha = 1 / (i + 1); q.drawImage(cv, 0, 0); } tags(t); return acc.toDataURL('image/jpeg', 0.94); };
window.ready = true;
if (!new URLSearchParams(location.search).has('rec')) { const { live } = await import('./story.js'); const r = document.querySelector('#r'), o = document.querySelector('#o'); let F = 80, l = performance.now(); const tick = (n) => { const pm = Math.round(10 * Math.pow(100, r.value / 100)); o.textContent = pm; F += (n - l) / 60000 * pm; l = n; live(F, n / 1000, pm); pose(n / 1000); R.render(S, K); requestAnimationFrame(tick); }; requestAnimationFrame(tick); } else document.body.classList.add('rec');

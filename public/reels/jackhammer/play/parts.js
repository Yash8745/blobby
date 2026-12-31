// The machine's parts. The cut plane is z = 0: everything in front of it is taken away.
import * as THREE from '../../ten-words/game/lib/three.module.js';
export const C = { steel: 0xb9c2cc, dark: 0x39424d, orange: 0xff7a1c, cut: 0xffa04d, brass: 0xe0a83a, copper: 0xc8692f };
const std = (color, metalness = 0.75, roughness = 0.32) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
export const mat = { steel: std(C.steel, 0.9, 0.25), dark: std(C.dark, 0.6, 0.5), orange: std(C.orange, 0.05, 0.42), cut: std(C.cut, 0, 0.75), brass: std(C.brass, 0.85, 0.28), copper: std(C.copper, 0.85, 0.35), black: std(0x20242b, 0.2, 0.7) };
export const cyl = (r, h, m, seg = 48, r2 = r) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), m); x.castShadow = x.receiveShadow = true; return x; };
// a shell turned around y: back half, plus its flat cut faces. profile is [outer radius, inner radius, y] from top to bottom
export function shell(profile, front) {
  const g = new THREE.Group(), out = profile.map(([o, , y]) => new THREE.Vector2(o, y)), inn = profile.map(([, i, y]) => new THREE.Vector2(i, y));
  const add = (pts, m, a) => { const x = new THREE.Mesh(new THREE.LatheGeometry(pts, 48, a, Math.PI), m); x.castShadow = x.receiveShadow = true; g.add(x); };
  const o2 = mat.orange.clone(); o2.side = THREE.DoubleSide; const i2 = mat.dark.clone(); i2.side = THREE.DoubleSide;
  if (front) { add(out, o2, -Math.PI / 2); return g; }
  add(out, o2, Math.PI / 2); add(inn, i2, Math.PI / 2);
  for (const s of [1, -1]) { const sh = new THREE.Shape(); out.forEach((p, i) => (i ? sh.lineTo(p.x * s, p.y) : sh.moveTo(p.x * s, p.y))); [...inn].reverse().forEach((p) => sh.lineTo(p.x * s, p.y));
    const c = mat.cut.clone(); c.side = THREE.DoubleSide; const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), c); f.position.z = 0.002; f.receiveShadow = true; g.add(f); }
  return g;
}
export const SHELL = [[1.0, 0.7, 9.75], [2.05, 1.7, 9.5], [2.1, 1.75, 7.0], [2.1, 1.75, 6.9], [2.1, 1.75, 4.75], [1.55, 1.02, 4.4], [1.5, 1.02, 0.9], [1.3, 0.62, 0.1], [0.85, 0.42, -1.1], [0.8, 0.42, -1.5]];
export function handles() { const g = new THREE.Group(); for (const s of [1, -1]) { const a = cyl(0.2, 1.7, mat.dark); a.rotation.z = Math.PI / 2; a.position.set(s * 2.7, 8.3, -0.3); const b = cyl(0.33, 1.5, mat.black); b.rotation.z = Math.PI / 2; b.position.set(s * 3.7, 8.3, -0.3); g.add(a, b); } return g; }
// Blobby: a dome that is stretched and squeezed by the space he is given
export function slime() {
  const g = new THREE.Group(), N = 40, geo = new THREE.SphereGeometry(1, 48, N), base = geo.attributes.position.array.slice();
  const m = new THREE.MeshPhysicalMaterial({ color: 0x0292ea, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x0062c0, emissiveIntensity: 0.18 });
  const body = new THREE.Mesh(geo, m); body.castShadow = true; g.add(body);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false })); face.renderOrder = 5; g.add(face);
  let last = '';
  g.shape = (r, h, wob) => { const p = geo.attributes.position, k = 5; // a superellipsoid: round when free, a full plug when squeezed
    for (let i = 0; i < p.count; i++) { let x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2]; const l = Math.hypot(x, z) || 1e-6, n = Math.pow(Math.pow(l, k) + Math.pow(Math.abs(y), k), -1 / k); const bulge = 1 + wob * Math.sin(y * 5 + wob * 40) * 0.05;
      p.setXYZ(i, x * n * r * bulge, y * n * h / 2, z * n * r * bulge); } p.needsUpdate = true; geo.computeVertexNormals(); };
  g.look = (name, dx = 0) => { const key = name + dx.toFixed(2); if (key === last) return; last = key; const q = cv.getContext('2d'); q.clearRect(0, 0, 512, 256); q.lineCap = 'round'; q.lineJoin = 'round'; q.strokeStyle = '#0c1c2c'; q.fillStyle = '#0c1c2c'; q.lineWidth = 22;
    for (const s of [-1, 1]) { const x = 256 + s * 92 + dx * 30, y = 128; q.beginPath();
      if (name === 'dot') { q.roundRect(x - 15, y - 46, 30, 92, 14); q.fill(); }
      else if (name === 'sleep') { q.moveTo(x - 38, y); q.lineTo(x + 38, y); q.stroke(); }
      else if (name === 'happy') { q.arc(x, y + 18, 40, Math.PI * 1.1, Math.PI * 1.9); q.stroke(); }
      else if (name === 'squeeze') { q.moveTo(x + s * 38, y - 40); q.lineTo(x - s * 26, y); q.lineTo(x + s * 38, y + 40); q.stroke(); }
      else { q.fillStyle = '#fff'; q.ellipse(x, y, 58, 70, 0, 0, 7); q.fill(); q.lineWidth = 12; q.stroke(); q.beginPath(); q.fillStyle = '#0c1c2c'; q.arc(x + dx * 26, y + (name === 'up' ? -22 : 4), 20, 0, 7); q.fill(); q.lineWidth = 22; } }
    tex.needsUpdate = true; };
  g.face = face; return g;
}

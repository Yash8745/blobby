import * as THREE from './lib/three.module.js';
import { rnd } from './world.js';

// One snowy fir branch, drawn needle by needle. The trunk end is at the bottom of the picture.
export function branchTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  let n = 0; const r = () => rnd(n++, 7.3);
  g.lineCap = 'round';
  function twig(x, y, ang, len, w) {
    const steps = Math.max(6, len / 5 | 0);
    g.strokeStyle = '#3b2a1e'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.stroke();
    for (let i = 0; i < steps; i++) {
      const t = i / steps, px = x + Math.cos(ang) * len * t, py = y + Math.sin(ang) * len * t;
      for (const side of [-1, 1]) for (let q = 0; q < 2; q++) {
        const a = ang + side * (0.55 + r() * 0.5), l = (15 + r() * 12) * (1.05 - t * 0.5), v = 34 + r() * 40 | 0;
        g.strokeStyle = `rgb(${v * 0.55 | 0},${v + 18},${v * 0.8 + 8 | 0})`; g.lineWidth = 2.3;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke();
      }
    }
  }
  const up = -Math.PI / 2;
  for (let i = 9; i >= 0; i--) { const t = i / 10, y = 500 - 400 * t; for (const s of [-1, 1]) twig(256, y, up + s * (0.75 + 0.1 * r()), 235 * (1 - t * 0.72), 4); }
  twig(256, 505, up, 440, 7);
  // snow lies along the twigs in uneven clumps
  for (let i = 0; i < 300; i++) {
    const t = r(), s = r() < 0.5 ? -1 : 1, k = r(), y0 = 500 - 420 * t, len = 215 * (1 - t * 0.72) * k, a = up + s * 0.78;
    const x = 256 + Math.cos(a) * len + (r() - 0.5) * 16, y = y0 + Math.sin(a) * len + (r() - 0.5) * 16, v = 222 + r() * 33 | 0;
    g.fillStyle = `rgba(${v - 8},${v - 2},${v},.93)`; g.beginPath(); g.ellipse(x, y, 4 + r() * 11, 3 + r() * 6, a, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function firGeometry(branches) {
  const pos = [], uv = [], nor = [], idx = []; const L = 20;
  for (let l = 0; l < L; l++) {
    const t = l / (L - 1), y0 = 1.0 + t * 8.6, rad = 2.75 * Math.pow(1 - t, 0.85) + 0.28, n = l > L - 4 ? 5 : branches;
    for (let i = 0; i < n; i++) {
      const a = (i + rnd(l, i) * 0.6 + l * 0.37) / n * Math.PI * 2, len = rad * (0.82 + 0.32 * rnd(i, l + 3)), w = len * 0.5, y = y0 + (rnd(l + 31, i) - 0.5) * 0.75 * (1 - t * 0.6);
      const ca = Math.cos(a), sa = Math.sin(a), b = pos.length / 3;
      const mid = -0.06 * len, tip = -(0.32 + 0.2 * rnd(l, i + 9)) * len;
      for (const [o, side, dy, v] of [[0, -1, 0.1, 0], [0, 1, 0.1, 0], [0.55, -1, mid - 0.12 * w, 0.55], [0.55, 1, mid - 0.12 * w, 0.55], [1, -1, tip - 0.1 * w, 1], [1, 1, tip - 0.1 * w, 1]]) {
        pos.push(ca * len * o - sa * side * w, y + dy, sa * len * o + ca * side * w); uv.push((side + 1) / 2, v);
        const nx = ca * 0.75, nz = sa * 0.75, q = Math.hypot(nx, 0.75, nz); nor.push(nx / q, 0.75 / q, nz / q);
      }
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4, b + 3, b + 5, b + 4);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

// The first draft's tree: three green cones on a stick.
export function coneTree() {
  const parts = [[2.6, 3.8, 3.2], [2.05, 3.4, 5.3], [1.4, 3.0, 7.4]].map(([r, h, y]) => new THREE.ConeGeometry(r, h, 7).translate(0, y, 0).toNonIndexed());
  return merge(parts);
}
export function merge(list) {
  const g = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const arrays = list.map((p) => p.attributes[name].array), size = name === 'uv' ? 2 : 3;
    const out = new Float32Array(arrays.reduce((s, a) => s + a.length, 0)); let at = 0;
    for (const a of arrays) { out.set(a, at); at += a.length; }
    g.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  return g;
}

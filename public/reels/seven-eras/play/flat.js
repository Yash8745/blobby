import { T, W, H, SX, GY, RINGY, RISE, SPEED, hop, rings, scroll, rnd, dome, mood, eyes } from './run.js';
const mod = (a, b) => ((a % b) + b) % b;
// 1962: a round radar tube that can only light up dots; old dots fade slowly
export function y1962(q, t) {
  const g = q.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6f7f84'); g.addColorStop(0.5, '#8d9ca0'); g.addColorStop(1, '#5d6c71'); q.fillStyle = g; q.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { q.fillStyle = `rgba(255,255,255,${rnd(i) * 0.05})`; q.fillRect(rnd(i + 1) * W, rnd(i + 2) * H, 60 + rnd(i + 3) * 120, 2); }
  const cx = 540, cy = 900, R = 505; for (const [r, c] of [[R + 62, '#2b3437'], [R + 48, '#aebabd'], [R + 22, '#3c474a'], [R, '#04140d']]) { q.fillStyle = c; q.beginPath(); q.arc(cx, cy, r, 0, 7); q.fill(); }
  q.save(); q.beginPath(); q.arc(cx, cy, R, 0, 7); q.clip(); const rg = q.createRadialGradient(cx, cy, 40, cx, cy, R); rg.addColorStop(0, '#0c3a26'); rg.addColorStop(1, '#03110b'); q.fillStyle = rg; q.fillRect(0, 0, W, H);
  const dot = (x, y, r, a, c) => { q.globalAlpha = a * 0.35; q.fillStyle = c; q.beginPath(); q.arc(x, y, r * 2.6, 0, 7); q.fill(); q.globalAlpha = a; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
  for (let k = 5; k >= 0; k--) { const u = t - k * 0.05, a = k ? 0.28 * (1 - k / 6) : 1, c = k ? '#8dff5a' : '#d9ffe9', p = hop(u), s = scroll(u), y = GY - 95 - p.h * (RISE - 20);
    for (let i = 0; i < 44; i++) { const x = mod(i * 27 - s, 1188) - 50; dot(x, GY - 78 + Math.round(Math.sin(i * 1.7) * 6), 4.5, a, c); }
    if (!k) for (let i = 0; i < 34; i++) dot(mod(rnd(i) * 1100 - s * 0.12, 1100), 430 + rnd(i + 50) * 600, 1.5 + rnd(i + 9) * 2.4, 0.4 + 0.6 * rnd(i + Math.floor(t * 9)), '#bfffd8');
    for (let i = 0; i < 30; i++) { const an = Math.PI + i / 29 * Math.PI, w = 88 * (1 + p.squash), h = 118 * (1 - p.squash); dot(SX + Math.cos(an) * w, y + Math.sin(an) * h, 5, a, c); if (i % 2) dot(SX - w + i / 29 * w * 2, y, 5, a, c); }
    if (mood(u) === 'wide') for (const dx of [4, 54]) { for (let i = 0; i < 9; i++) dot(SX + dx + Math.cos(i * 0.698) * 19, y - 56 + Math.sin(i * 0.698) * 21, 4, a, c); dot(SX + dx + 5, y - 56, 5.5, a, c); } else for (const dx of [12, 46]) for (const dy of [-66, -54, -42]) dot(SX + dx, y + dy, 5.5, a, c);
    for (const r of rings(u)) for (let i = 0; i < 40; i++) { const an = i / 40 * 6.283; dot(r.x + Math.cos(an) * 62, RINGY + Math.sin(an) * 175, 5, a, c); }
    const sx = mod(900 - u * 46, 1300) - 100, sy = 560 + Math.sin(u * 0.7) * 40, an = -0.5 + u * 0.25; for (let i = 0; i < 12; i++) { const v = i / 11, px = (v - 0.5) * 100, py = (i % 2 ? 1 : -1) * 20 * (1 - v); dot(sx + px * Math.cos(an) - py * Math.sin(an), sy + px * Math.sin(an) + py * Math.cos(an), 4, a, c); } }
  q.globalAlpha = 1; const hl = q.createLinearGradient(200, 380, 620, 900); hl.addColorStop(0, 'rgba(255,255,255,.17)'); hl.addColorStop(0.5, 'rgba(255,255,255,0)'); q.fillStyle = hl; q.beginPath(); q.ellipse(370, 640, 250, 190, -0.7, 0, 7); q.fill(); q.restore();
  for (const [i, x] of [150, 410, 670, 930].entries()) { q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.arc(x + 8, 1712, 66, 0, 7); q.fill(); q.fillStyle = '#20282a'; q.beginPath(); q.arc(x, 1700, 64, 0, 7); q.fill(); q.fillStyle = '#4a5558'; q.beginPath(); q.arc(x, 1700, 48, 0, 7); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 8; const a = -2 + i + Math.sin(t * 1.3 + i) * 0.5; q.beginPath(); q.moveTo(x, 1700); q.lineTo(x + Math.cos(a) * 44, 1700 + Math.sin(a) * 44); q.stroke(); }
  for (const [x, y] of [[60, 60], [1020, 60], [60, 1860], [1020, 1860], [60, 1560], [1020, 1560]]) { q.fillStyle = '#c9d2d4'; q.beginPath(); q.arc(x, y, 20, 0, 7); q.fill(); q.fillStyle = '#58666a'; q.fillRect(x - 15, y - 3, 30, 6); }
}
// 1972: white blocks on black, and nothing else
const DIG = ['757', '262', '717', '737', '571', '747', '767', '711', '777'];
export function y1972(q, t) {
  const p = hop(t), s = scroll(t), Q = 18; q.fillStyle = '#15171c'; q.fillRect(0, 0, W, H); q.fillStyle = '#f4f4f0'; const b = (x, y, w, h) => q.fillRect(Math.round(x / Q) * Q, Math.round(y / Q) * Q, w, h);
  for (let y = 0; y < H; y += 72) q.fillRect(531, y, 18, 36);
  b(0, GY, W, 18); for (let i = 0; i < 9; i++) b(mod(i * 160 - s, 1440) - 160, GY + 54, 72, 18);
  const y = GY - p.h * RISE, w = p.squash > 0.1 ? 180 : 144, h = p.squash > 0.1 ? 90 : 126; b(SX - w / 2, y - h, w, h); q.fillStyle = '#15171c'; if (mood(t) === 'happy') for (const d of [-18, 36]) { b(SX + d, y - h + 54, 18, 18); b(SX + d + 18, y - h + 36, 18, 18); b(SX + d + 36, y - h + 54, 18, 18); } else { b(SX + 10, y - h + 36, 18, 36); b(SX + 46, y - h + 36, 18, 36); } q.fillStyle = '#f4f4f0';
  for (const r of rings(t)) { b(r.x - 54, RINGY - 180, 108, 18); b(r.x - 54, RINGY + 162, 108, 18); b(r.x - 72, RINGY - 162, 18, 324); b(r.x + 54, RINGY - 162, 18, 324); }
  const bt = t - 7.4, bx = 540 + 440 * (2 / Math.PI) * Math.asin(Math.sin(bt * 2.6)), by = 560 + 170 * (2 / Math.PI) * Math.asin(Math.sin(bt * 3.7 + 1)); b(bx - 18, by - 18, 36, 36); b(36, by - 90, 36, 180); b(1008, by - 90, 36, 180);
  for (const [n, x] of [[Math.floor(bt / 2.4) % 9, 250], [Math.floor(bt / 1.7 + 1) % 9, 700]]) { [...'012'].forEach((r) => { const v = +DIG[n][r]; for (let c = 0; c < 3; c++) if (v & (4 >> c)) q.fillRect(x + c * 36, 410 + r * 36, 36, 36); }); }
  q.fillStyle = 'rgba(0,0,0,.16)'; for (let yy = 0; yy < H; yy += 9) q.fillRect(0, yy, W, 3);
}
// 1985: big pixels, 25 colours at once
const A = document.createElement('canvas'); A.width = 180; A.height = 320; const a = A.getContext('2d'); const sheet = new Image(); sheet.src = 'lib/blobby.png'; const faces = new Image(); faces.src = 'lib/blobby-faces.png'; export const loaded = Promise.all([sheet.decode(), faces.decode()]);
const PAL = ['#3cbcfc', '#0078f8', '#0000bc', '#fcfcfc', '#bcbcbc', '#f8d878', '#f8b800', '#ac7c00', '#e45c10', '#f83800', '#a81000', '#f878f8', '#d800cc', '#940084', '#b8f818', '#00b800', '#006800', '#58d854', '#58f898', '#00a844', '#00fcfc', '#008888', '#f0d0b0', '#503000', '#080808'];
export function y1985(q, t) {
  const p = hop(t), s = Math.floor(scroll(t) / 6), gy = Math.round(GY / 6), R = (x, y, w, h, c) => { a.fillStyle = PAL[c]; a.fillRect(Math.round(x), Math.round(y), w, h); };
  R(0, 0, 180, 320, 0); for (let i = 0; i < 5; i++) { const x = mod(i * 62 - s * 0.25, 300) - 40, y = 74 + (i % 3) * 22; R(x + 4, y - 4, 16, 4, 3); R(x, y, 28, 6, 3); R(x + 3, y + 6, 22, 2, 20); }
  for (let i = 0; i < 6; i++) { const x = mod(i * 56 - s * 0.4, 336) - 56; for (let k = 0; k < 28; k++) R(x + k, gy - 20 - k, 56 - 2 * k, 1, k > 21 ? 3 : 15); for (let k = 0; k < 12; k++) R(x + 28 + (k * 7) % 14, gy - 40 + k * 2, 2, 1, 16); }
  R(0, gy - 20, 180, 20, 17); for (let i = 0; i < 12; i++) { const x = mod(i * 25 - s * 0.7, 300) - 30, k = i % 3; if (k < 2) { R(x + 6, gy - 12, 4, 12, 7); for (let j = 0; j < 4; j++) R(x + j, gy - 30 + (3 - j) * 5, 16 - 2 * j, 6, j % 2 ? 14 : 19); } else { R(x + 4, gy - 9, 2, 9, 15); R(x, gy - 15, 10, 6, 11); R(x + 3, gy - 13, 4, 2, 6); } }
  for (let i = 0; i < 14; i++) { const x = mod(i * 16 - s, 224) - 16; R(x, gy, 16, 16, 8); R(x, gy, 16, 3, 14); R(x, gy + 3, 16, 1, 15); R(x, gy + 15, 16, 1, 10); R(x + 15, gy + 4, 1, 12, 10); for (let j = 1; j < 7; j++) { R(x, gy + j * 16, 16, 16, j % 2 ? 23 : 7); R(x + (j % 2) * 8, gy + j * 16, 7, 7, j % 2 ? 7 : 8); } }
  for (const r of rings(t)) { const x = r.x / 6, y = RINGY / 6; for (let i = 0; i < 64; i++) { const an = i / 64 * 6.283; R(x + Math.cos(an) * 10 - 2, y + Math.sin(an) * 30 - 2, 4, 4, i % 8 < 4 ? 6 : 9); } }
  for (let i = 0; i < 4; i++) { const x = mod(i * 80 + 30 - s, 320) - 20, f = [8, 5, 2, 5][Math.floor(t * 8) % 4]; R(x - f / 2, gy - 44, f, 10, 6); R(x - f / 2 + 1, gy - 42, Math.max(1, f - 3), 6, 5); }
  const m = mood(t), n = Math.floor(t * 8), f = m === 'wide' ? 26 + (n % 6) : m === 'happy' ? 33 + (n % 2) : p.squash > 0.1 ? 2 : p.h > 0.25 ? 16 : 0, y = gy - p.h * RISE / 6, sq = m === 'dot' ? 0 : p.squash * 0.6, hh = Math.round(48 * (1 - sq)); a.imageSmoothingEnabled = false; a.drawImage(m === 'dot' ? sheet : faces, (f % 7) * 162, Math.floor(f / 7) * 95, 162, 95, Math.round(SX / 6 - 40), Math.round(y + 1 - hh), 81, hh);
  if (t > 16.3) { const n = Math.min(25, Math.floor((t - 16.3) * 28)); R(27, 62, 126, 46, 24); for (let i = 0; i < n; i++) { const x = 31 + (i % 9) * 13, y = 66 + Math.floor(i / 9) * 13; if (i === 24) R(x, y, 12, 12, 3); R(x + (i === 24), y + (i === 24), i === 24 ? 10 : 12, i === 24 ? 10 : 12, i); } }
  q.imageSmoothingEnabled = false; q.drawImage(A, 0, 0, W, H); q.imageSmoothingEnabled = true; q.fillStyle = 'rgba(0,0,30,.10)'; for (let yy = 0; yy < H; yy += 6) q.fillRect(0, yy, W, 2);
}
// 2014: no light, no shine, only flat shapes and long shadows
export function y2014(q, t) {
  const p = hop(t), s = scroll(t); q.fillStyle = '#ffd9c7'; q.fillRect(0, 0, W, H); for (const [r, c] of [[430, '#ffe3d3'], [320, '#ffeee2'], [210, '#fff8ef']]) { q.fillStyle = c; q.beginPath(); q.arc(700, 760, r, 0, 7); q.fill(); }
  const tri = (x, w, h, c, d) => { q.fillStyle = c; q.beginPath(); q.moveTo(x - w, GY); q.lineTo(x, GY - h); q.lineTo(x + w, GY); q.fill(); q.fillStyle = d; q.beginPath(); q.moveTo(x, GY - h); q.lineTo(x + w, GY); q.lineTo(x, GY); q.fill(); };
  for (let i = 0; i < 6; i++) tri(mod(i * 330 - s * 0.18, 1980) - 330, 300, 420 + rnd(i) * 200, '#f7a8a0', '#ee948f'); for (let i = 0; i < 7; i++) tri(mod(i * 260 - s * 0.35, 1820) - 260, 200, 220 + rnd(i + 5) * 120, '#8d6fa8', '#7c5f98');
  for (let i = 0; i < 9; i++) { const x = mod(i * 190 - s * 0.7, 1710) - 190, h = 150 + rnd(i) * 90; q.fillStyle = '#2f6f6d'; q.beginPath(); q.moveTo(x, GY - h); q.lineTo(x + 420, GY - h + 420); q.lineTo(x, GY); q.fill(); q.fillStyle = '#5a4150'; q.fillRect(x - 9, GY - 70, 18, 70); q.fillStyle = '#39a59b'; q.beginPath(); q.arc(x, GY - h, 74, 0, 7); q.fill(); q.fillStyle = '#2d8f87'; q.beginPath(); q.arc(x, GY - h, 74, -1.57, 1.57); q.fill(); }
  q.fillStyle = '#2aa198'; q.fillRect(0, GY, W, H); q.fillStyle = '#238b83'; q.fillRect(0, GY + 130, W, H); for (let i = 0; i < 8; i++) { q.fillStyle = '#45bdb2'; q.fillRect(mod(i * 210 - s, 1680) - 200, GY + 40, 100, 14); }
  const y = GY - p.h * RISE; q.save(); q.beginPath(); q.rect(0, GY, W, H); q.clip(); q.fillStyle = 'rgba(0,0,0,.13)'; q.beginPath(); q.moveTo(SX - 95, GY); q.lineTo(SX + 95, GY); q.lineTo(SX + 795, GY + 700); q.lineTo(SX + 605, GY + 700); q.fill(); q.restore();
  const back = (r) => { q.lineWidth = 40; q.strokeStyle = '#d65b5b'; q.beginPath(); q.ellipse(r.x, RINGY, 66, 185, 0, 1.57, 4.71); q.stroke(); }, fore = (r) => { q.lineWidth = 40; q.strokeStyle = '#ff7f6e'; q.beginPath(); q.ellipse(r.x, RINGY, 66, 185, 0, -1.57, 1.57); q.stroke(); q.fillStyle = '#5a4150'; q.fillRect(r.x - 12, RINGY + 200, 24, GY - RINGY - 200); };
  rings(t).forEach(back); q.fillStyle = '#06a5ed'; dome(q, SX, y, 200, 150, p.squash); q.fill(); q.save(); dome(q, SX, y, 200, 150, p.squash); q.clip(); q.fillStyle = '#0592d3'; q.fillRect(SX, y - 200, 200, 220); q.restore(); eyes(q, mood(t), SX + 38, y - 72 * (1 - p.squash), 27, 30); rings(t).forEach(fore);
}

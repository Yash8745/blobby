// The run is one function of time: where the ground is, how high the slime is, and when each world begins.
export const T = [0, 7.41, 13.93, 20.35, 27.36, 29.96, 35.0], END = 42, YEARS = [1962, 1972, 1985, 1997, 2005, 2014, 2026];
export const W = 1080, H = 1920, SX = 400, GY = 1330, SPEED = 520; // the slime's column, the ground line, pixels a second
export const RINGY = 860; // the middle of a ring; the slime's middle is here at the top of a jump
const tops = []; { const all = [...T.slice(1)]; let a = 0.45; for (const b of all) { const n = Math.max(1, Math.round((b - a) / 0.92)); for (let i = 0; i < n; i++) tops.push(a + (b - a) * i / n); a = b; } for (let i = 0; i < 12; i++) tops.push(a + i * 0.92); }
export function hop(t) { let i = 0; while (i < tops.length - 2 && t >= (tops[i] + tops[i + 1]) / 2) i++; const top = tops[i], half = i === 0 ? 0.46 : t < top ? (top - tops[i - 1]) / 2 : (tops[i + 1] - top) / 2; const u = Math.max(-1, Math.min(1, (t - top) / half)); const big = T.some((x) => x && Math.abs(x - top) < 1e-6); const h = 1 - u * u, k = Math.max(0, 1 - h * 6); return { h: h * (big ? 1 : 0.55), squash: k * 0.32, vy: -u, big, top }; }
export const RISE = GY - 75 - RINGY;
export const era = (t) => { let e = 0; while (e < 6 && t >= T[e + 1]) e++; return e; };
export const rings = (t, pad = 900) => T.slice(1).map((x, i) => ({ x: SX + (x - t) * SPEED, i })).filter((r) => r.x > -pad && r.x < W + pad);
export const scroll = (t) => t * SPEED;
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function dome(q, x, y, w, h, sq) { const a = w / 2 * (1 + sq), b = h * (1 - sq); q.beginPath(); q.moveTo(x - a, y - b * 0.12); q.bezierCurveTo(x - a * 1.02, y - b * 0.75, x - a * 0.6, y - b, x, y - b); q.bezierCurveTo(x + a * 0.6, y - b, x + a * 1.02, y - b * 0.75, x + a, y - b * 0.12); q.quadraticCurveTo(x + a, y, x + a * 0.8, y); q.lineTo(x - a * 0.8, y); q.quadraticCurveTo(x - a, y, x - a, y - b * 0.12); q.closePath(); }
// his face follows the voice: wide, dot, happy, worry, shock, bored, squint
const MOODS = [[0, 'wide'], [3.5, 'dot'], [T[1], 'happy'], [8.94, 'dot'], [T[2], 'wide'], [18.0, 'happy'], [T[3], 'worry'], [25.25, 'shock'], [T[4], 'happy'], [T[5], 'bored'], [33.55, 'squint'], [T[6], 'dot'], [35.4, 'happy'], [37.7, 'dot'], [38.95, 'happy']];
export const mood = (t) => { let m = 'dot'; for (const [at, name] of MOODS) if (t >= at) m = name; return m; };
// two eyes in ink, drawn around (x, y); k is the size
export function eyes(q, m, x, y, gap, k, ink = '#0c2233') {
  q.lineCap = 'round'; q.lineJoin = 'round'; q.strokeStyle = q.fillStyle = ink; q.lineWidth = 0.34 * k;
  for (const s of [-1, 1]) { const ex = x + s * gap; q.beginPath();
    if (m === 'happy') { q.arc(ex, y + 0.35 * k, 0.75 * k, Math.PI * 1.08, Math.PI * 1.92); q.stroke(); }
    else if (m === 'shock') { q.moveTo(ex + s * 0.6 * k, y - 0.7 * k); q.lineTo(ex - s * 0.5 * k, y); q.lineTo(ex + s * 0.6 * k, y + 0.7 * k); q.stroke(); }
    else if (m === 'bored') { q.moveTo(ex - 0.75 * k, y - 0.05 * k); q.lineTo(ex + 0.75 * k, y - 0.05 * k); q.stroke(); q.beginPath(); q.arc(ex, y + 0.05 * k, 0.42 * k, 0, Math.PI); q.fill(); }
    else if (m === 'squint') { q.moveTo(ex - s * -0.7 * k, y - 0.55 * k); q.lineTo(ex - s * 0.7 * k, y - 0.1 * k); q.stroke(); q.beginPath(); q.arc(ex, y + 0.2 * k, 0.36 * k, 0, 7); q.fill(); }
    else if (m === 'wide' || m === 'worry') { q.fillStyle = '#fff'; q.lineWidth = 0.2 * k; q.arc(ex, y, 0.95 * k, 0, 7); q.fill(); q.stroke(); q.beginPath(); q.fillStyle = ink; q.arc(ex + 0.2 * k, y + (m === 'worry' ? 0.3 : 0) * k, 0.4 * k, 0, 7); q.fill(); if (m === 'worry') { q.lineWidth = 0.3 * k; q.beginPath(); q.moveTo(ex + s * 1.0 * k, y - 1.15 * k); q.lineTo(ex - s * 0.7 * k, y - 1.6 * k); q.stroke(); } }
    else { q.lineWidth = 0.6 * k; q.moveTo(ex, y - 0.55 * k); q.lineTo(ex, y + 0.55 * k); q.stroke(); } }
}

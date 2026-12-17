/**
 * The toy's whole game, with no DOM, clock or randomness.
 * Coordinates are in px; y = 0 is the platform and negative is above it.
 */
export type Drop = { id: number; x: number; y: number };

export type ToyState = {
  mode: "idle" | "playing";
  x: number;
  vy: number;
  y: number;
  facing: "left" | "right";
  caught: number;
  drops: Drop[];
  /** Milliseconds stepped since the mode began. */
  tick: number;
};

export type Input = { left: boolean; right: boolean; hop: boolean };

export const BOX = { width: 96, height: 56 };
export const DROP = { width: 24, height: 16 };

const RUN_SPEED = 220;
const WALK_SPEED = 60;
const HOP_VELOCITY = -420;
const GRAVITY = 1200;
const FALL_SPEED = 160;
const DROP_EVERY = 1100;
const IDLE_HOP_EVERY = 2400;
const DROP_FROM = -400;

export function initial(width: number): ToyState {
  return {
    mode: "idle",
    x: Math.max(0, (width - BOX.width) / 2),
    vy: 0,
    y: 0,
    facing: "right",
    caught: 0,
    drops: [],
    tick: 0,
  };
}

export function start(s: ToyState): ToyState {
  return { ...s, mode: "playing", caught: 0, drops: [], tick: 0 };
}

export function stop(s: ToyState): ToyState {
  return { ...s, mode: "idle", drops: [], tick: 0 };
}

export function step(s: ToyState, input: Input, dt: number, width: number): ToyState {
  const tick = s.tick + Math.round(dt * 1000);
  const passed = (every: number) => Math.floor(tick / every) > Math.floor(s.tick / every);
  const playing = s.mode === "playing";
  const maxX = Math.max(0, width - BOX.width);

  let { facing } = s;
  let direction: number;
  if (playing) {
    direction = Number(input.right) - Number(input.left);
    if (direction !== 0) facing = direction < 0 ? "left" : "right";
  } else {
    if (s.x >= maxX) facing = "left";
    else if (s.x <= 0) facing = "right";
    direction = facing === "left" ? -1 : 1;
  }
  const speed = playing ? RUN_SPEED : WALK_SPEED;
  const x = Math.min(maxX, Math.max(0, s.x + direction * speed * dt));

  const hop = playing ? input.hop : passed(IDLE_HOP_EVERY);
  let vy = hop && s.y === 0 ? HOP_VELOCITY : s.vy;
  let y = s.y;
  if (y < 0 || vy < 0) {
    vy += GRAVITY * dt;
    y += vy * dt;
    if (y >= 0) {
      y = 0;
      vy = 0;
    }
  }

  let { caught } = s;
  const drops: Drop[] = [];
  for (const drop of s.drops) {
    const next = { ...drop, y: drop.y + FALL_SPEED * dt };
    const hit =
      next.x < x + BOX.width &&
      next.x + DROP.width > x &&
      next.y < y &&
      next.y + DROP.height > y - BOX.height;
    if (hit) caught += 1;
    else if (next.y + DROP.height < 0) drops.push(next);
  }
  if (playing && passed(DROP_EVERY)) {
    const span = Math.max(1, width - DROP.width);
    drops.push({ id: Math.floor(tick / DROP_EVERY), x: (tick * 137) % span, y: DROP_FROM });
  }

  return { mode: s.mode, x, vy, y, facing, caught, drops, tick };
}

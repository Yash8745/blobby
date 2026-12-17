import type { ToyState } from "./machine";

/** Every atlas is 7 columns of 162x95 frames, anchored bottom-centre. */
export const FRAME = { width: 162, height: 95, columns: 7 };

/** Copied from the atlas.json files; a test keeps the two in step. */
export const ACTIONS = {
  idle: { sheet: "momo", action: "idle", fps: 5, frames: [0, 1, 2, 3, 4, 5, 6] },
  run: { sheet: "momo", action: "run", fps: 9, frames: [0, 1, 2, 3, 4, 5, 6] },
  jump: { sheet: "momo", action: "jump", fps: 10, frames: [14, 15, 16, 17, 18] },
  ask: {
    sheet: "blobby-reactions",
    action: "ask",
    fps: 12,
    frames: [20, 21, 22, 23, 24, 25],
  },
  wow: {
    sheet: "blobby-reactions",
    action: "wow",
    fps: 12,
    frames: [26, 27, 28, 29, 30, 31],
  },
};

export const SHEETS = ["momo", "momo-left", "blobby-reactions", "blobby-reactions-left"];

export type Sprite = { sheet: string; frame: number };

export const STILL: Sprite = { sheet: "momo", frame: 0 };

/** The frame to show: a caught headline beats airborne, which beats walking. */
export function spriteFor(s: ToyState, wowUntil: number, moving = true): Sprite {
  const action =
    s.tick < wowUntil
      ? ACTIONS.wow
      : s.y < 0
        ? ACTIONS.jump
        : moving
          ? ACTIONS.run
          : ACTIONS.idle;
  // In the air the pose follows the speed: stretch going up, arch coming down.
  const index =
    action === ACTIONS.jump
      ? s.vy < -280
        ? 1
        : s.vy < -60
          ? 2
          : s.vy < 160
            ? 3
            : 4
      : Math.floor((s.tick * action.fps) / 1000) % action.frames.length;
  const sheet = s.facing === "left" ? `${action.sheet}-left` : action.sheet;
  return { sheet, frame: action.frames[index] };
}

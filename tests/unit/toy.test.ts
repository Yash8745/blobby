import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { initial, start, step, stop, type ToyState } from "../../src/toy/machine";
import { ACTIONS, spriteFor, STILL } from "../../src/toy/sprite";

const W = 440;
const none = { left: false, right: false, hop: false };
const right = { ...none, right: true };
const left = { ...none, left: true };
const hop = { ...none, hop: true };

function run(s: ToyState, input: typeof none, seconds: number, dt = 0.02) {
  for (let i = 0; i < Math.round(seconds / dt); i++) s = step(s, input, dt, W);
  return s;
}

describe("idle", () => {
  it("never reads input", () => {
    const s = initial(W);
    expect(run(s, { left: true, right: true, hop: true }, 6)).toEqual(run(s, none, 6));
  });

  it("walks back and forth on his own, inside the platform", () => {
    let s = initial(W);
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      s = step(s, none, 0.02, W);
      seen.add(s.facing);
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThanOrEqual(W - 96);
    }
    expect([...seen].sort()).toEqual(["left", "right"]);
  });

  it("hops every 2.4 s and drops no headlines", () => {
    expect(run(initial(W), none, 2.38).y).toBe(0);
    expect(run(initial(W), none, 2.5).y).toBeLessThan(0);
    expect(run(initial(W), none, 6).drops).toEqual([]);
  });
});

describe("playing", () => {
  it("moves 22 px in 0.1 s", () => {
    const s = start(initial(W));
    const r = step(s, right, 0.1, W);
    expect(r.x - s.x).toBeCloseTo(22);
    expect(r.facing).toBe("right");
    const l = step(s, left, 0.1, W);
    expect(s.x - l.x).toBeCloseTo(22);
    expect(l.facing).toBe("left");
  });

  it("clamps x to the platform", () => {
    expect(run(start(initial(W)), right, 5).x).toBe(W - 96);
    expect(run(start(initial(W)), left, 5).x).toBe(0);
  });

  it("hops and returns to the ground", () => {
    const up = step(start(initial(W)), hop, 0.02, W);
    expect(up.y).toBeLessThan(0);
    const down = run(up, none, 1);
    expect(down.y).toBe(0);
    expect(down.vy).toBe(0);
  });

  it("ignores hop in mid-air", () => {
    const up = run(step(start(initial(W)), hop, 0.02, W), none, 0.2);
    expect(step(up, hop, 0.02, W)).toEqual(step(up, none, 0.02, W));
  });

  it("spawns a headline every 1.1 s at a deterministic x", () => {
    expect(run(start(initial(W)), none, 1.08).drops).toHaveLength(0);
    const s = run(start(initial(W)), none, 1.1);
    expect(s.drops).toHaveLength(1);
    expect(s.drops[0].x).toBe((s.tick * 137) % (W - 24));
  });

  it("starts a headline above the tallest stage, out of sight", () => {
    // A 490 px frame: 488 inside, less the 24 px platform and 80 px of controls.
    const [drop] = run(start(initial(W)), none, 1.1).drops;
    expect(drop.y + 16).toBeLessThanOrEqual(-384);
  });

  it("catches an overlapping headline and removes it", () => {
    const s = start(initial(W));
    const r = step({ ...s, drops: [{ id: 9, x: s.x + 30, y: -50 }] }, none, 0.02, W);
    expect(r.caught).toBe(1);
    expect(r.drops).toEqual([]);
  });

  it("lets a missed headline fall at 160 px/s and leave at the ground", () => {
    const s = { ...start(initial(W)), drops: [{ id: 9, x: 0, y: -200 }] };
    expect(step(s, none, 0.1, W).drops[0].y).toBeCloseTo(-184);
    const gone = run(s, none, 1.3);
    expect(gone.drops.some((d) => d.id === 9)).toBe(false);
    expect(gone.caught).toBe(0);
  });

  it("is deterministic and does not mutate its input", () => {
    const s = start(initial(W));
    const copy = structuredClone(s);
    const a = run(s, right, 3);
    expect(run(s, right, 3)).toEqual(a);
    expect(s).toEqual(copy);
  });

  it("resets the count on start and clears headlines on stop", () => {
    const s = { ...initial(W), caught: 4 };
    expect(start(s)).toMatchObject({ mode: "playing", caught: 0, tick: 0 });
    const stopped = stop({ ...start(s), caught: 2, drops: [{ id: 1, x: 0, y: 0 }] });
    expect(stopped).toMatchObject({ mode: "idle", caught: 2, drops: [] });
  });
});

describe("sprite frames", () => {
  it("match the shipped atlas files", () => {
    for (const { sheet, action, frames, fps } of Object.values(ACTIONS)) {
      for (const dir of [sheet, `${sheet}-left`]) {
        const atlas = JSON.parse(readFileSync(`public/sprites/${dir}/atlas.json`, "utf8"));
        const a = atlas.actions.find((x: { name: string }) => x.name === action);
        expect(a.frames).toEqual(frames);
        expect(a.fps).toBe(fps);
      }
    }
  });

  it("picks the sheet by direction and the action by state", () => {
    const s = initial(W);
    expect(spriteFor(s, 0)).toMatchObject({ sheet: "momo" });
    expect(spriteFor({ ...s, facing: "left" }, 0).sheet).toBe("momo-left");
    expect(ACTIONS.jump.frames).toContain(spriteFor({ ...s, y: -20, vy: -400 }, 0).frame);
    expect(spriteFor(s, s.tick + 100).sheet).toBe("blobby-reactions");
    expect(STILL).toEqual({ sheet: "momo", frame: 0 });
  });
});

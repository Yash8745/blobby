import { useCallback, useEffect, useRef, useState } from "react";
import { initial, start, step, stop, type ToyState } from "./machine";

export type Side = "left" | "right";
export type View = { state: ToyState; wowUntil: number; moving: boolean };

/** A tap shorter than this still moves Blobby this long. */
const MIN_TAP_MS = 200;
const WOW_MS = 600;
const FALLBACK_WIDTH = 440;

const noInput = () => ({
  keys: { left: false, right: false },
  held: null as Side | null,
  tap: null as { side: Side; until: number } | null,
  hop: false,
});

/** Runs the state machine on animation frames and collects input for it. */
export function useToyGame(still: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const game = useRef<ToyState | null>(null);
  const input = useRef(noInput());
  const wowUntil = useRef(0);
  const [view, setView] = useState<View | null>(null);

  const current = useCallback(() => {
    const width = stage.current?.clientWidth || FALLBACK_WIDTH;
    game.current ??= initial(width);
    return { state: game.current, width };
  }, []);

  useEffect(() => {
    if (still) return;
    let frame = 0;
    let last: number | null = null;
    const loop = (now: number) => {
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      const { state, width } = current();
      const { keys, held, tap, hop } = input.current;
      const touch = held ?? (tap && performance.now() < tap.until ? tap.side : null);
      const left = keys.left || touch === "left";
      const right = keys.right || touch === "right";
      const next = step(state, { left, right, hop }, dt, width);
      input.current.hop = false;
      game.current = next;
      if (next.caught > state.caught) wowUntil.current = next.tick + WOW_MS;
      const moving = next.mode === "idle" || left !== right;
      setView({ state: next, wowUntil: wowUntil.current, moving });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [still, current]);

  const change = (to: (s: ToyState) => ToyState) => {
    game.current = to(current().state);
    input.current = noInput();
    wowUntil.current = 0;
    setView({ state: game.current, wowUntil: 0, moving: false });
  };

  return {
    stage,
    view,
    play: () => change(start),
    quit: () => change(stop),
    setKey: (side: Side, down: boolean) => {
      input.current.keys[side] = down;
    },
    press: (side: Side) => {
      input.current.held = side;
      input.current.tap = { side, until: performance.now() + MIN_TAP_MS };
    },
    release: () => {
      input.current.held = null;
    },
    hop: () => {
      input.current.hop = true;
    },
    clear: () => {
      input.current = noInput();
    },
  };
}

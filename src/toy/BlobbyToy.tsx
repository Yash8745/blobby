"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { withBase } from "../lib/base";
import { BOX, DROP } from "./machine";
import { FRAME, SHEETS, spriteFor, STILL } from "./sprite";
import { useReducedMotion } from "./useReducedMotion";
import { useToyGame, type Side } from "./useToyGame";

const atlas = (sheet: string) => withBase(`/sprites/${sheet}/atlas.png`);

const ARROWS: Record<string, Side> = { ArrowLeft: "left", ArrowRight: "right" };

export default function BlobbyToy() {
  const still = useReducedMotion();
  const { stage, ...game } = useToyGame(still);
  const box = useRef<HTMLDivElement>(null);

  const view = still ? null : game.view;
  const state = view?.state;
  const playing = state?.mode === "playing";
  const sprite = view ? spriteFor(view.state, view.wowUntil, view.moving) : STILL;

  // Fetch every sheet up front so turning round never shows a blank frame.
  useEffect(() => {
    for (const sheet of SHEETS) new Image().src = atlas(sheet);
  }, []);

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    // Keys on the Play/Stop button, or while idle, belong to the page.
    if (!playing || event.target !== event.currentTarget) return;
    const down = event.type === "keydown";
    // Browser shortcuts stay the browser's. Releases still count, or a key sticks.
    if (down && (event.altKey || event.ctrlKey || event.metaKey)) return;
    const side = ARROWS[event.key];
    if (side) game.setKey(side, down);
    else if (event.key !== " ") return;
    else if (down) game.hop();
    event.preventDefault();
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!playing || event.button !== 0) return;
    event.preventDefault();
    box.current?.focus({ preventScroll: true });
    if ((event.target as HTMLElement).dataset.hit) return game.hop();
    const rect = event.currentTarget.getBoundingClientRect();
    game.press(event.clientX < rect.left + rect.width / 2 ? "left" : "right");
  }

  function toggle() {
    if (playing) return game.quit();
    game.play();
    box.current?.focus({ preventScroll: true });
  }

  return (
    <div className="toy">
      <div
        ref={box}
        className="toy-box"
        role="group"
        aria-label={still ? "Blobby toy" : "Blobby toy: arrow keys move, Space hops"}
        tabIndex={playing ? 0 : -1}
        onKeyDown={onKey}
        onKeyUp={onKey}
        onBlur={game.clear}
      >
        <div
          ref={stage}
          className={playing ? "toy-stage is-playing" : "toy-stage"}
          onPointerDown={onPointerDown}
          onPointerUp={game.release}
          onPointerCancel={game.release}
          onPointerLeave={game.release}
        >
          {state?.drops.map((drop) => (
            <div
              key={drop.id}
              className="toy-drop"
              aria-hidden="true"
              style={{ ...DROP, left: drop.x, top: `calc(100% + ${drop.y}px)` }}
            />
          ))}
          <div
            className="toy-sprite"
            aria-hidden="true"
            style={{
              width: FRAME.width,
              height: FRAME.height,
              left: state
                ? state.x + (BOX.width - FRAME.width) / 2
                : `calc(50% - ${FRAME.width / 2}px)`,
              bottom: -(state?.y ?? 0),
              backgroundImage: `url(${atlas(sprite.sheet)})`,
              backgroundPosition: `-${(sprite.frame % FRAME.columns) * FRAME.width}px -${
                Math.floor(sprite.frame / FRAME.columns) * FRAME.height
              }px`,
            }}
          >
            <div className="toy-hit" data-hit="true" style={BOX} />
          </div>
        </div>
        <div className="toy-platform" aria-hidden="true" />
        {!still && (
          <div className="toy-controls">
            <p className="toy-status">Blobby hops on his own. Steer him.</p>
            <button type="button" className="pill pill-light toy-pill" onClick={toggle}>
              {playing ? "Stop" : "Play"}
            </button>
          </div>
        )}
      </div>
      <div className="toy-caption">
        <p className="mono">Blobby on the news feed</p>
        <p className="mono">news {String(state?.caught ?? 0).padStart(3, "0")}</p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { withBase } from "../lib/base";
import type { Reel } from "../lib/content";

export default function Lightbox({ reel, onClose }: { reel: Reel; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current!.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = overflow;
      opener?.focus();
    };
  }, [onClose]);

  // The two guards catch Tab leaving either end and send focus round to the other.
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={reel.title}
      // Clicking the backdrop must not drop focus onto the page behind.
      onMouseDown={(event) => {
        if (!(event.target instanceof HTMLVideoElement)) event.preventDefault();
      }}
    >
      <span data-guard tabIndex={0} onFocus={() => videoRef.current!.focus()} />
      <button ref={closeRef} type="button" className="pill pill--brand" onClick={onClose}>
        Close
      </button>
      <video
        ref={videoRef}
        src={withBase(reel.full)}
        poster={withBase(reel.poster)}
        aria-label={reel.title}
        tabIndex={0}
        controls
        autoPlay
        playsInline
      />
      <span data-guard tabIndex={0} onFocus={() => closeRef.current!.focus()} />
    </div>
  );
}

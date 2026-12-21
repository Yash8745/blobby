"use client";

import { useEffect, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/* Marks <html data-scrolled> so the pinned header can show its shadow, and offers
   Back to top once the page is more than a screen down. */
export default function ScrollCues() {
  const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > 8, () => false);
  const far = useSyncExternalStore(subscribe, () => window.scrollY > window.innerHeight, () => false);

  useEffect(() => {
    const root = document.documentElement;
    if (scrolled) root.dataset.scrolled = "true";
    else delete root.dataset.scrolled;
  }, [scrolled]);

  return (
    <button
      type="button"
      className="to-top pill pill--brand"
      hidden={!far}
      onClick={() => {
        // Focus moves to the page start, so keyboard users carry on from the top and the
        // button is not hidden while it holds focus.
        document.querySelector<HTMLElement>(".wordmark")?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      Back to top
    </button>
  );
}

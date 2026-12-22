"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "../lib/base";
import type { Sample } from "../lib/catalog";
import { useReducedMotion } from "../toy/useReducedMotion";

/* Real output from a pack. It plays, muted, while it is on screen; a press pauses it. */
export default function SampleVideo({ sample }: { sample: Sample }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const pausedByHand = useRef(false);
  const still = useReducedMotion();

  function play() {
    ref.current?.play()?.catch((error: DOMException) => {
      // Autoplay refused, or paused before it started: the poster stays up.
      if (error.name !== "NotAllowedError" && error.name !== "AbortError") console.warn("sample failed", error);
    });
  }

  useEffect(() => {
    const video = ref.current!;
    // React sets only the property; autoplay rules look at the default too.
    video.defaultMuted = video.muted = true;
    if (still || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.4) video.pause();
        else if (!pausedByHand.current) play();
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [still]);

  function toggle() {
    pausedByHand.current = playing;
    if (playing) ref.current?.pause();
    else play();
  }

  return (
    <button type="button" className="sample" aria-label={`${playing ? "Pause" : "Play"}: ${sample.alt}`} onClick={toggle}>
      <video
        ref={ref}
        src={withBase(sample.video)}
        poster={withBase(sample.poster)}
        width={360}
        height={640}
        muted
        playsInline
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
    </button>
  );
}

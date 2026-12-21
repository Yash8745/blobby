"use client";

import { useEffect, useRef } from "react";
import { withBase } from "../lib/base";
import type { ReelLink } from "../lib/content";
import { linkProps } from "../lib/link";
import { useReducedMotion } from "../toy/useReducedMotion";

type Props = {
  reel: ReelLink;
};

const hasFinePointer = () => window.matchMedia?.("(pointer: fine)").matches ?? false;

function preview(video: HTMLVideoElement) {
  video.play()?.catch((error: DOMException) => {
    // Autoplay refused, or paused before it started: the poster stays up.
    if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
      console.warn("reel preview failed", video.src, error);
    }
  });
}

/** React only sets the muted property; the attribute matters for autoplay rules. */
function mute(video: HTMLVideoElement | null) {
  if (video) video.defaultMuted = video.muted = true;
}

/* A muted preview plays here; the reel itself plays on Instagram. */
export default function ReelCard({ reel }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const still = useReducedMotion();

  // Touch screens have no hover, so a mostly visible card previews by itself.
  useEffect(() => {
    const video = videoRef.current!;
    if (still) {
      video.pause();
      return;
    }
    if (hasFinePointer() || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.4) preview(video);
        else video.pause();
      },
      // 0.4, so a card taller than a landscape phone screen can still get there.
      { threshold: [0, 0.4] },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [still]);

  return (
    <article className="reel">
      <a
        className="reel-media"
        aria-label={`Watch on Instagram: ${reel.title}`}
        {...linkProps(reel.instagramUrl)}
        onMouseEnter={() => {
          if (!still && hasFinePointer()) preview(videoRef.current!);
        }}
        onMouseLeave={() => {
          if (hasFinePointer()) videoRef.current!.pause();
        }}
      >
        <video
          ref={(video) => {
            videoRef.current = video;
            mute(video);
          }}
          src={withBase(reel.preview)}
          poster={withBase(reel.poster)}
          aria-label={`Preview of ${reel.title}`}
          muted
          playsInline
          loop
          preload="metadata"
        />
        <span className="pill reel-play">Watch on Instagram</span>
      </a>
      <h3>{reel.title}</h3>
      <p className="reel-source mono">from the source: {reel.source}</p>
      <p className="mono">{reel.month}</p>
    </article>
  );
}

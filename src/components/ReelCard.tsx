"use client";

import { useEffect, useRef } from "react";
import { withBase } from "../lib/base";
import type { Reel, ReelLink } from "../lib/content";
import { linkProps } from "../lib/link";
import { useReducedMotion } from "../toy/useReducedMotion";

type Props = {
  reel: ReelLink;
  onPlay: (reel: Reel) => void;
  /** True while the lightbox is open: previews stay still. */
  suspended?: boolean;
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

export default function ReelCard({ reel, onPlay, suspended = false }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const still = useReducedMotion() || suspended;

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
      <div
        className="reel-media"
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
        <button
          type="button"
          className="pill reel-play"
          aria-label={`Play: ${reel.title}`}
          onClick={(event) => {
            // Safari does not focus clicked buttons; the lightbox returns focus here.
            event.currentTarget.focus();
            onPlay(reel);
          }}
        >
          Play
        </button>
      </div>
      <h3>{reel.title}</h3>
      <p className="reel-source mono">from the source: {reel.source}</p>
      <div className="reel-meta">
        <p className="mono">{reel.month}</p>
        <a
          className="text-link"
          aria-label={
            reel.hasOwnLink
              ? `Open on Instagram: ${reel.title}`
              : "Follow on Instagram: opens the Blobby profile"
          }
          {...linkProps(reel.instagramUrl)}
        >
          {reel.hasOwnLink ? "Open on Instagram" : "Follow on Instagram"}
        </a>
      </div>
    </article>
  );
}

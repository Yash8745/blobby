"use client";

import { useCallback, useState } from "react";
import { getReels, type Reel } from "../lib/content";
import Band from "./Band";
import Lightbox from "./Lightbox";
import ReelCard from "./ReelCard";

const reels = getReels();

export default function ReelGrid() {
  const [open, setOpen] = useState<Reel | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <Band tone="sky" pad="band" id="reels">
      <h2 className="pixel">Reels</h2>
      <ul className="reel-grid">
        {reels.map((reel) => (
          <li key={reel.slug}>
            <ReelCard reel={reel} onPlay={setOpen} suspended={open !== null} />
          </li>
        ))}
      </ul>
      {open && <Lightbox reel={open} onClose={close} />}
    </Band>
  );
}

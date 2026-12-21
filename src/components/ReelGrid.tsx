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
    <Band tone="paper" pad="band" id="reels">
      <h2>Reels</h2>
      <p className="reels-note">
        Reels preview on hover, or as you scroll on a phone. Press Play for the full reel, or find
        Blobby on Instagram.
      </p>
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

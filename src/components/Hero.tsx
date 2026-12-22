import type { ReactNode } from "react";
import Band from "./Band";
import Pill from "./Pill";

export default function Hero({ toy }: { toy: ReactNode }) {
  return (
    <Band tone="paper" pad="hero" className="sky-scene">
      <div className="hero">
        <div>
          <h1>Every link from the reels, and the kits behind them.</h1>
          <p className="hero-sub">
            Blobby makes 30-second reels on AI tools and news. Each reel has a page with its
            sources, and the kits and prompts we make them with are free to take.
          </p>
          <div className="hero-actions">
            <Pill href="/resource/free/" variant="free">
              Get free resources
            </Pill>
            <Pill href="/r/" variant="plain">
              Find your reel
            </Pill>
          </div>
        </div>
        <div className="hero-toy">{toy}</div>
      </div>
    </Band>
  );
}

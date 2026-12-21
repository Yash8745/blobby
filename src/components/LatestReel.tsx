import { getReels, getSite } from "../lib/content";
import { linkProps } from "../lib/link";
import Band from "./Band";
import ReelCard from "./ReelCard";

/* One reel, and a way to the rest on Instagram: reels play there, not here. */
export default function LatestReel() {
  const [latest] = getReels();
  const { instagramUrl } = getSite();
  return (
    <Band tone="sky" id="reels">
      <div className="latest-reel">
        <ReelCard reel={latest} />
        <div className="latest-reel-text">
          <h2 className="pixel">Latest reel</h2>
          <p>Every reel is on Instagram. Watch them there, then come back here for the links from each one.</p>
          <a className="pill pill--brand pill--coin-shadow" {...linkProps(instagramUrl)}>
            See more reels on Instagram
          </a>
        </div>
      </div>
    </Band>
  );
}

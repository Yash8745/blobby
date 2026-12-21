import { withBase } from "../lib/base";
import type { ReelResourcesLink } from "../lib/catalog";
import { formatDay } from "../lib/dates";
import Pill from "./Pill";
import ResourceList from "./ResourceList";

export default function ReelResourceView({ reel }: { reel: ReelResourcesLink }) {
  const shopPath = reel.product ? `/shop/${reel.product}/` : "/shop/";
  return (
    <article className="reel-res">
      <div className="reel-res-media">
        {reel.poster && (
          // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized
          <img src={withBase(reel.poster)} alt={`Cover of the reel: ${reel.title}`} width={720} height={1280} />
        )}
        <Pill href={reel.instagramUrl} variant="plain">
          {reel.hasOwnLink ? "Watch on Instagram" : "Open the profile on Instagram"}
        </Pill>
      </div>
      <div className="reel-res-main">
        <p className="mono">Reel from {formatDay(reel.postedOn)}</p>
        <h1>{reel.title}</h1>
        <p className="reel-res-intro">Everything the reel mentions, with where it comes from.</p>
        <ResourceList resources={reel.resources} />
        <div className="reel-res-buy">
          <h2>Make reels like this</h2>
          <p>The kit and Claude Code skills we use, as packs you can buy.</p>
          <Pill href={shopPath} variant="buy">
            Buy paid resources
          </Pill>
        </div>
      </div>
    </article>
  );
}

import { withBase } from "../lib/base";
import { packPath, type ReelResourcesLink } from "../lib/catalog";
import { formatDay } from "../lib/dates";
import Pill from "./Pill";
import ResourceList from "./ResourceList";

export default function ReelResourceView({ reel }: { reel: ReelResourcesLink }) {
  const packs = reel.product ? packPath(reel.product) : "/resource/free/";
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
        <ResourceList resources={reel.resources} />
        <div className="reel-res-buy">
          <h2>Make reels like this</h2>
          <p>The kit and prompts we use are free. Take them and make your own.</p>
          <Pill href={packs} variant="free">
            Get free resources
          </Pill>
        </div>
      </div>
    </article>
  );
}

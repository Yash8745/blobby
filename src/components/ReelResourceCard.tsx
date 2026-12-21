import { withBase } from "../lib/base";
import type { ReelResourcesLink } from "../lib/catalog";
import { formatDay } from "../lib/dates";

export default function ReelResourceCard({ reel }: { reel: ReelResourcesLink }) {
  return (
    <a className="reel-res-card" href={withBase(`/r/${reel.slug}/`)}>
      {reel.poster && (
        // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized
        <img src={withBase(reel.poster)} alt="" width={720} height={1280} loading="lazy" />
      )}
      <span className="reel-res-card-body">
        <span className="reel-res-card-title">{reel.title}</span>
        <span className="mono">
          {reel.resources.length} links, {formatDay(reel.postedOn)}
        </span>
      </span>
    </a>
  );
}

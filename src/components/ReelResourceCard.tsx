import { withBase } from "../lib/base";
import type { ReelResourcesLink } from "../lib/catalog";
import { formatDay } from "../lib/dates";
import Folder from "./Folder";

const KIND: Record<string, string> = { talk: "Talk", repo: "Repo", tool: "Tool", doc: "Doc" };

export default function ReelResourceCard({ reel }: { reel: ReelResourcesLink }) {
  return (
    <a className="reel-res-card" href={withBase(`/r/${reel.slug}/`)}>
      <Folder sheets={reel.resources.map((r) => ({ kind: KIND[r.kind] ?? r.kind, title: r.title }))}>
        {reel.poster && (
          // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized
          <img src={withBase(reel.poster)} alt="" width={720} height={1280} loading="lazy" />
        )}
      </Folder>
      <span className="reel-res-card-body">
        <span className="reel-res-card-title">{reel.title}</span>
        <span className="mono">
          {reel.resources.length} {reel.resources.length === 1 ? "link" : "links"}, {formatDay(reel.postedOn)}
        </span>
      </span>
    </a>
  );
}

import type { ReelResourcesLink } from "../lib/catalog";
import ReelResourceCard from "./ReelResourceCard";

export default function ReelResourceIndex({ reels }: { reels: ReelResourcesLink[] }) {
  return (
    <ul className="reel-res-grid">
      {reels.map((reel) => (
        <li key={reel.slug}>
          <ReelResourceCard reel={reel} />
        </li>
      ))}
    </ul>
  );
}

import type { Tier } from "../lib/catalog";
import { formatDay } from "../lib/dates";
import { inr } from "../lib/money";

/** Nothing when the tier has no price. A launch price always says when it ends. */
export default function Price({ tier }: { tier: Tier }) {
  if (tier.priceInr === undefined) return null;
  return (
    <p className="price">
      <span className="price-main">{inr(tier.priceInr)}</span>
      {tier.priceUsdHint !== undefined && <span className="price-hint">about ${tier.priceUsdHint}</span>}
      {tier.regularPriceInr !== undefined && tier.launchEndsOn && (
        <span className="price-launch">
          Launch price: {inr(tier.priceInr)} until {formatDay(tier.launchEndsOn)}, then{" "}
          {inr(tier.regularPriceInr)}
        </span>
      )}
    </p>
  );
}

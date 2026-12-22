import type { Tier } from "../lib/catalog";
import { inr } from "../lib/money";
import Pill from "./Pill";

/** Nothing unless the tier is on sale. */
export default function BuyButton({ product, tier }: { product: string; tier: Tier }) {
  if (tier.status !== "live" || !tier.buyUrl || tier.priceInr === undefined) return null;
  const price = inr(tier.priceInr);
  return (
    <Pill href={tier.buyUrl} variant="buy" label={`Buy the full package for ${price}: ${product}`}>
      Buy the full package for {price}
    </Pill>
  );
}

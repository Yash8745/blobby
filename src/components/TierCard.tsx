import type { Product, Tier } from "../lib/catalog";
import { inr } from "../lib/money";
import Pill from "./Pill";
import Price from "./Price";

function Action({ product, tier }: { product: Product; tier: Tier }) {
  if (tier.status === "free" && tier.freeUrl) {
    return (
      <Pill href={tier.freeUrl} variant="brand">
        Get free
      </Pill>
    );
  }
  if (tier.status === "live" && tier.buyUrl && tier.priceInr !== undefined) {
    return (
      <Pill
        href={tier.buyUrl}
        variant="buy"
        label={`Buy ${product.name} ${tier.name} for ${inr(tier.priceInr)}`}
      >
        Buy {inr(tier.priceInr)}
      </Pill>
    );
  }
  return (
    <a className="pill pill--plain" href="#newsletter">
      Notify me
    </a>
  );
}

export default function TierCard({ product, tier }: { product: Product; tier: Tier }) {
  return (
    <section className={`tier tier--${tier.status}`} aria-labelledby={`tier-${tier.name}`}>
      <h2 id={`tier-${tier.name}`}>{tier.name}</h2>
      <Price tier={tier} />
      <ul className="tier-includes">
        {tier.includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {tier.status === "soon" && <p className="mono">In the works</p>}
      <div className="tier-action">
        <Action product={product} tier={tier} />
      </div>
    </section>
  );
}

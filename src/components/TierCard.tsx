import type { Product, Tier } from "../lib/catalog";
import { getSite } from "../lib/content";
import { inr } from "../lib/money";
import Pill from "./Pill";
import Price from "./Price";

type Site = ReturnType<typeof getSite>;

/* Opens in place, so the visitor stays beside the tier they chose. */
function Notify({ tier, site }: { tier: Tier; site: Site }) {
  const id = `notify-${tier.name.toLowerCase()}`;
  return (
    <details className="notify">
      <summary className="pill pill--plain">Notify me</summary>
      <div className="notify-body">
        {site.newsletterOpen ? (
          <form method="post" action={site.kitFormUrl}>
            <label htmlFor={id}>Email me when {tier.name} opens</label>
            <div className="notify-row">
              <input id={id} name="email_address" type="email" autoComplete="email" required />
              <button className="pill pill--brand" type="submit">
                Subscribe
              </button>
            </div>
          </form>
        ) : (
          <p>
            Launches are announced on Instagram first.{" "}
            <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer">
              Follow {site.handle}
            </a>
          </p>
        )}
      </div>
    </details>
  );
}

function Action({ product, tier, site }: { product: Product; tier: Tier; site: Site }) {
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
  return <Notify tier={tier} site={site} />;
}

export default function TierCard({
  product,
  tier,
  site = getSite(),
}: {
  product: Product;
  tier: Tier;
  site?: Site;
}) {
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
        <Action product={product} tier={tier} site={site} />
      </div>
    </section>
  );
}

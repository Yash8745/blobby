import { withBase } from "../lib/base";
import type { Product } from "../lib/catalog";
import { inr } from "../lib/money";

function availability(product: Product): string {
  const free = product.tiers.some((t) => t.status === "free");
  const live = product.tiers
    .filter((t) => t.status === "live" && t.priceInr !== undefined)
    .map((t) => t.priceInr as number);
  if (live.length) return `${free ? "Free, or from" : "From"} ${inr(Math.min(...live))}`;
  if (free) return "Free now, paid tiers in the works";
  return "In the works";
}

/** A pack drawn as a pixel cartridge: label on top, details below. */
export default function ProductCard({ product }: { product: Product }) {
  return (
    <a className="cart" href={withBase(`/shop/${product.slug}/`)}>
      <span className="cart-label" aria-hidden="true">
        <span className="cart-label-name">{product.name}</span>
      </span>
      <span className="cart-body">
        <span className="cart-title">{product.name}</span>
        <span className="cart-summary">{product.summary}</span>
        <span className="cart-status">{availability(product)}</span>
      </span>
    </a>
  );
}

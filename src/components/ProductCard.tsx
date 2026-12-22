import { withBase } from "../lib/base";
import type { Product } from "../lib/catalog";
import { inr } from "../lib/money";
import Folder from "./Folder";

function availability(product: Product): string {
  const free = product.tiers.some((t) => t.status === "free");
  const live = product.tiers
    .filter((t) => t.status === "live" && t.priceInr !== undefined)
    .map((t) => t.priceInr as number);
  if (live.length) return `${free ? "Free, or from" : "From"} ${inr(Math.min(...live))}`;
  if (product.tiers.every((t) => t.status === "free")) return "Free";
  if (free) return "Free now, paid tiers in the works";
  return "In the works";
}

/** What a tier adds: its first item that is not "Everything in <lower tier>". */
function firstNew(includes: string[]): string {
  return includes.find((item) => !item.startsWith("Everything in")) ?? includes[0] ?? "";
}

/** A pack drawn as a pixel cartridge: label on top, details below. */
export default function ProductCard({ product }: { product: Product }) {
  return (
    <a className="cart" href={withBase(`/shop/${product.slug}/`)}>
      <Folder sheets={product.tiers.map((t) => ({ kind: t.name, title: firstNew(t.includes) }))}>
        <span className="cart-label" aria-hidden="true">
          <span className="cart-label-name">{product.name}</span>
        </span>
      </Folder>
      <span className="cart-body">
        <span className="cart-title">{product.name}</span>
        <span className="cart-summary">{product.summary}</span>
        <span className="cart-status">{availability(product)}</span>
      </span>
    </a>
  );
}

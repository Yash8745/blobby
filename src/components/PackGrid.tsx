import { freeTier, getProducts } from "../lib/catalog";
import { getSite } from "../lib/content";
import PackCard from "./PackCard";

/** Every pack that can be had for free today. */
export default function PackGrid() {
  const site = getSite();
  return (
    <ul className="cart-grid">
      {getProducts()
        .filter((product) => freeTier(product).status === "free")
        .map((product) => (
          <li key={product.slug}>
            <PackCard product={product} site={site} />
          </li>
        ))}
    </ul>
  );
}

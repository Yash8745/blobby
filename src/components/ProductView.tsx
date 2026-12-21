import type { Product } from "../lib/catalog";
import TierCard from "./TierCard";

export default function ProductView({ product }: { product: Product }) {
  return (
    <article className="product">
      <header className="product-head">
        <h1>{product.name}</h1>
        <p>{product.summary}</p>
      </header>
      <div className="tiers">
        {product.tiers.map((tier) => (
          <TierCard key={tier.name} product={product} tier={tier} />
        ))}
      </div>
      {product.notices.length > 0 && (
        <ul className="product-notices" aria-label="Credits and licences">
          {product.notices.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

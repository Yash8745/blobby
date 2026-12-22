import { withBase } from "../lib/base";
import { freeTier, fullTier, packPath, type Product } from "../lib/catalog";
import type { getSite } from "../lib/content";
import Folder from "./Folder";
import GetFree from "./GetFree";

type Props = { product: Product; site: ReturnType<typeof getSite> };

/** A free pack: its picture opens the pack's page, the red button gets the files. No price here. */
export default function PackCard({ product, site }: Props) {
  const free = freeTier(product);
  return (
    <article className="pack">
      <a className="cart" href={withBase(packPath(product.slug))}>
        <Folder sheets={free.includes.slice(0, 3).map((title) => ({ kind: "Inside", title }))}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized */}
          <img className="cart-cover" src={withBase(product.cover)} alt="" width={800} height={600} />
        </Folder>
        <span className="cart-body">
          <span className="cart-name">{product.name}</span>
          <span className="cart-title">{product.headline}</span>
        </span>
      </a>
      {free.freeUrl && (
        <div className="pack-action">
          <GetFree
            name={product.name}
            file={free.freeUrl}
            formUrl={site.kitFormUrl}
            byEmail={site.freeByEmail}
            fullHref={fullTier(product) && `${packPath(product.slug)}#full`}
          />
        </div>
      )}
    </article>
  );
}

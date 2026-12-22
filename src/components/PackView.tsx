import { withBase } from "../lib/base";
import { freeTier, fullTier, packPath, type Product } from "../lib/catalog";
import { getSite } from "../lib/content";
import Band from "./Band";
import BuyButton from "./BuyButton";
import CompareTable from "./CompareTable";
import Faq from "./Faq";
import GetFree from "./GetFree";
import NotifyForm from "./NotifyForm";
import Price from "./Price";
import SampleVideo from "./SampleVideo";

const QUESTIONS = [
  ["How do I get the files?", "After you pay, Razorpay sends you to a page with your download links. Your receipt has the payment ID, so you can come back for them later."],
  ["Do I pay once?", "Yes. One payment, no subscription."],
  ["Can I get a refund?", "No. All sales are final, so try the free version first. If a file is broken or missing, write to us and we send you a working one."],
  ["Can I use it for client work?", "Yes. You can sell the videos you make. You can't resell or share the files themselves."],
];

function Includes({ items }: { items: string[] }) {
  return (
    <ul className="includes">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** A pack's page: the free files first, then the full package, then the two side by side. */
export default function PackView({ product }: { product: Product }) {
  const site = getSite();
  const free = freeTier(product);
  const full = fullTier(product);
  return (
    <>
      <Band tone="paper" pad="hero">
        <article className="pack-hero">
          <div className="pack-hero-text">
            <h1>{product.headline}</h1>
            <p className="pack-lead">{product.summary}</p>
            {free.freeUrl ? (
              <GetFree
                name={product.name}
                file={free.freeUrl}
                formUrl={site.kitFormUrl}
                byEmail={site.freeByEmail}
                fullHref={full && `${packPath(product.slug)}#full`}
              />
            ) : (
              <NotifyForm slug={product.slug} name={product.name} site={site} />
            )}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized */}
          <img className="pack-hero-img" src={withBase(product.cover)} alt={product.coverAlt} width={800} height={600} />
          <div className="pack-inside">
            <h2>{free.status === "free" ? `In the free ${product.name}` : `Planned for the ${product.name}`}</h2>
            <Includes items={free.includes} />
          </div>
        </article>
      </Band>

      {full && (
        <Band tone="sky" id="full">
          <section className="full" aria-labelledby="full-title">
            <div className="full-head">
              <h2 id="full-title">The must-have: the full package</h2>
              <p className="pack-lead">{product.pitch}</p>
            </div>
            {product.samples && (
              <div className={`samples samples--${product.samples.length}`}>
                {product.samples.map((sample) => (
                  <SampleVideo key={sample.video} sample={sample} />
                ))}
              </div>
            )}
            <div className="full-text">
              <p className="full-plus">Everything in the free one, and:</p>
              <Includes items={full.includes} />
              <Price tier={full} />
              <BuyButton product={product.name} tier={full} />
              <p className="popup-note">
                Pay once through Razorpay and download right away. All sales are final.
              </p>
            </div>
          </section>
        </Band>
      )}

      <Band tone="paper">
        {full && product.compare && (
          <section className="compare-section" aria-labelledby="compare-title">
            <h2 id="compare-title">What you get in each</h2>
            <CompareTable rows={product.compare} />
          </section>
        )}
        {full && (
          <section aria-labelledby="faq-title" className="pack-faq">
            <h2 id="faq-title">Before you buy</h2>
            <Faq questions={QUESTIONS} />
          </section>
        )}
        {product.notices.length > 0 && (
          <ul className="product-notices" aria-label="What you need, and credits">
            {product.notices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        )}
      </Band>
    </>
  );
}

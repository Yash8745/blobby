import type { Metadata } from "next";
import Band from "@/src/components/Band";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import TextLink from "@/src/components/TextLink";
import { withBase } from "@/src/lib/base";
import { freeTier, fullTier, getProducts, packPath } from "@/src/lib/catalog";

/* Where the button in the sign-up email leads. */
export const metadata: Metadata = { title: "Your free files · Blobby", robots: { index: false } };

export default function Welcome() {
  return (
    <>
      <Header />
      <main>
        <Band tone="paper" pad="hero">
          <div className="section-head">
            <h1>Here are your free files</h1>
            <p>Take one or all three. Unzip it and open README.md first.</p>
          </div>
          <ul className="files">
            {getProducts().map((product) => {
              const { freeUrl } = freeTier(product);
              if (!freeUrl) return null;
              return (
                <li key={product.slug}>
                  <div>
                    <h2>{product.name}</h2>
                    <p>{product.headline}.</p>
                    {fullTier(product) && (
                      <TextLink href={`${packPath(product.slug)}#full`}>See the full {product.name}</TextLink>
                    )}
                  </div>
                  <a className="pill pill--free" href={withBase(freeUrl)} download aria-label={`Download the ${product.name}`}>
                    Download
                  </a>
                </li>
              );
            })}
          </ul>
        </Band>
      </main>
      <Footer />
    </>
  );
}

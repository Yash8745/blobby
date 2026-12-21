import type { Metadata } from "next";
import Band from "@/src/components/Band";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Newsletter from "@/src/components/Newsletter";
import ProductCard from "@/src/components/ProductCard";
import { getProducts } from "@/src/lib/catalog";
import { getSite } from "@/src/lib/content";
import { SITE_URL, shareCards } from "@/src/lib/share";

export const metadata: Metadata = {
  title: "Shop · Blobby",
  description: "Kits and Claude Code skill packs for making short videos and getting work done with AI.",
  ...shareCards(`${SITE_URL}shop/`),
};

export default function Shop() {
  return (
    <>
      <Header />
      <main>
        <Band tone="paper" pad="hero">
          <div className="section-head">
            <h1 className="pixel">Shop</h1>
            <p>Kits and Claude Code skill packs, each with a free tier. Packs open one by one.</p>
          </div>
          <ul className="cart-grid">
            {getProducts().map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </Band>
        <Newsletter site={getSite()} heading="Get an email when a pack opens." />
      </main>
      <Footer />
    </>
  );
}

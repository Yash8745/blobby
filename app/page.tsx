import Band from "@/src/components/Band";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Hero from "@/src/components/Hero";
import Newsletter from "@/src/components/Newsletter";
import ProductCard from "@/src/components/ProductCard";
import LatestReel from "@/src/components/LatestReel";
import ReelResourceIndex from "@/src/components/ReelResourceIndex";
import TextLink from "@/src/components/TextLink";
import { getProducts, getResources } from "@/src/lib/catalog";
import { getSite } from "@/src/lib/content";
import BlobbyToy from "@/src/toy/BlobbyToy";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero toy={<BlobbyToy />} />
        <Band tone="sky">
          <div className="section-head">
            <h2>Links from the latest reels</h2>
            <TextLink href="/r/">All reel links</TextLink>
          </div>
          <ReelResourceIndex reels={getResources().slice(0, 3)} />
        </Band>
        <Band tone="paper">
          <div className="section-head">
            <h2 className="pixel">Shop</h2>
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
        <LatestReel />
        <Newsletter site={getSite()} />
      </main>
      <Footer />
    </>
  );
}

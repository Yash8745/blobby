import type { Metadata } from "next";
import Band from "@/src/components/Band";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import NotifyForm from "@/src/components/NotifyForm";
import PackGrid from "@/src/components/PackGrid";
import ReelResourceIndex from "@/src/components/ReelResourceIndex";
import { freeTier, getProducts, getResources } from "@/src/lib/catalog";
import { getSite } from "@/src/lib/content";
import { SITE_URL, shareCards } from "@/src/lib/share";

export const metadata: Metadata = {
  title: "Free resources · Blobby",
  description: "Free kits and prompts for making reels and writing with AI, and the links from every Blobby reel.",
  ...shareCards(`${SITE_URL}resource/free/`),
};

export default function FreeResources() {
  const next = getProducts().filter((product) => freeTier(product).status !== "free");
  return (
    <>
      <Header />
      <main>
        <Band tone="paper" pad="hero">
          <div className="section-head">
            <h1>Free resources</h1>
            <p>The kits and prompts behind the reels. Pick one and it&apos;s yours.</p>
          </div>
          <PackGrid />
          {next.map((product) => (
            <section key={product.slug} className="coming" aria-labelledby={`coming-${product.slug}`}>
              <div>
                <h2 id={`coming-${product.slug}`}>Coming next: {product.name}</h2>
                <p>{product.summary}</p>
              </div>
              <NotifyForm slug={product.slug} name={product.name} site={getSite()} />
            </section>
          ))}
        </Band>
        <Band tone="sky">
          <div className="section-head">
            <h2>Came from a reel? Its links are here</h2>
          </div>
          <ReelResourceIndex reels={getResources()} />
        </Band>
      </main>
      <Footer />
    </>
  );
}

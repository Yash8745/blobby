import Band from "@/src/components/Band";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Hero from "@/src/components/Hero";
import Newsletter from "@/src/components/Newsletter";
import PackGrid from "@/src/components/PackGrid";
import ReelResourceIndex from "@/src/components/ReelResourceIndex";
import TextLink from "@/src/components/TextLink";
import { getResources } from "@/src/lib/catalog";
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
        <Band tone="paper" id="free">
          <div className="section-head">
            <h2>Free resources</h2>
            <p>The kits and prompts behind the reels. Pick one and it&apos;s yours.</p>
          </div>
          <PackGrid />
        </Band>
        <Newsletter site={getSite()} />
      </main>
      <Footer />
    </>
  );
}

import type { Metadata } from "next";
import Band from "@/src/components/Band";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import ReelResourceIndex from "@/src/components/ReelResourceIndex";
import { getResources } from "@/src/lib/catalog";
import { SITE_URL, shareCards } from "@/src/lib/share";

export const metadata: Metadata = {
  title: "Reel resources · Blobby",
  description: "The talks, repos and tools from every Blobby reel, one page per reel.",
  ...shareCards(`${SITE_URL}r/`),
};

export default function ReelResources() {
  return (
    <>
      <Header />
      <main>
        <Band tone="paper" pad="hero">
          <div className="section-head">
            <h1 className="pixel">Reel resources</h1>
            <p>Every link from every reel. Commented a keyword? Your reel is here.</p>
          </div>
          <ReelResourceIndex reels={getResources()} />
        </Band>
      </main>
      <Footer />
    </>
  );
}

import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Hero from "@/src/components/Hero";
import Newsletter from "@/src/components/Newsletter";
import ReelGrid from "@/src/components/ReelGrid";
import { getSite } from "@/src/lib/content";
import BlobbyToy from "@/src/toy/BlobbyToy";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero toy={<BlobbyToy />} />
        <ReelGrid />
        <Newsletter site={getSite()} />
      </main>
      <Footer />
    </>
  );
}

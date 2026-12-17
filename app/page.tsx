import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Hero from "@/src/components/Hero";
import ReelGrid from "@/src/components/ReelGrid";
import BlobbyToy from "@/src/toy/BlobbyToy";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero toy={<BlobbyToy />} />
        <ReelGrid />
      </main>
      <Footer />
    </>
  );
}

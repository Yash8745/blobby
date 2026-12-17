import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Hero from "@/src/components/Hero";
import BlobbyToy from "@/src/toy/BlobbyToy";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero toy={<BlobbyToy />} />
      </main>
      <Footer />
    </>
  );
}

import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Hero from "@/src/components/Hero";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero toy={<div className="toy-placeholder" aria-hidden="true" />} />
      </main>
      <Footer />
    </>
  );
}

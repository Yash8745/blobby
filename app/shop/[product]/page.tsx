import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Band from "@/src/components/Band";
import Faq from "@/src/components/Faq";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Newsletter from "@/src/components/Newsletter";
import ProductView from "@/src/components/ProductView";
import { getProduct, getProducts } from "@/src/lib/catalog";
import { getSite } from "@/src/lib/content";
import { SITE_URL, shareCards } from "@/src/lib/share";

type Params = { params: Promise<{ product: string }> };

export const dynamicParams = false;

const QUESTIONS = [
  ["How do I get the files?", "Free tiers download straight away. After a purchase you get a download link on the claim page and in your receipt."],
  ["Can I get a refund?", "Digital packs are not refunded. If a file does not work as described, write to us and we fix it."],
  ["Can I share the files?", "Each purchase is for one person. Credits for any third-party code come with the files."],
];

export function generateStaticParams() {
  return getProducts().map((p) => ({ product: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = getProduct((await params).product);
  if (!product) return {};
  return {
    title: `${product.name} · Blobby shop`,
    description: product.summary,
    ...shareCards(`${SITE_URL}shop/${product.slug}/`),
  };
}

export default async function ProductPage({ params }: Params) {
  const product = getProduct((await params).product);
  if (!product) notFound();
  return (
    <>
      <Header />
      <main>
        <Band tone="paper" pad="hero">
          <ProductView product={product} />
        </Band>
        <Band tone="sky">
          <h2 className="faq-title pixel">Questions</h2>
          <Faq questions={QUESTIONS} />
        </Band>
        <Newsletter site={getSite()} heading="Get an email when a pack opens." />
      </main>
      <Footer />
    </>
  );
}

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
  ["How do I get the files?", "After you pay, Razorpay sends you to the claim page, where your download links appear. Your Razorpay receipt has the payment ID, so you can claim again later."],
  ["Can I get a refund?", "No. All sales are final. Try the free version first. If a file is broken or missing, write to us and we send you a working one."],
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

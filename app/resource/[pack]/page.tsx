import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Newsletter from "@/src/components/Newsletter";
import PackView from "@/src/components/PackView";
import { getProduct, getProducts, packPath } from "@/src/lib/catalog";
import { getSite } from "@/src/lib/content";
import { SITE_URL, shareCards } from "@/src/lib/share";

type Params = { params: Promise<{ pack: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProducts().map((p) => ({ pack: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = getProduct((await params).pack);
  if (!product) return {};
  return {
    title: `${product.name} · Blobby`,
    description: `${product.headline}. ${product.summary}`,
    ...shareCards(`${SITE_URL.slice(0, -1)}${packPath(product.slug)}`),
  };
}

export default async function PackPage({ params }: Params) {
  const product = getProduct((await params).pack);
  if (!product) notFound();
  return (
    <>
      <Header />
      <main>
        <PackView product={product} />
        <Newsletter site={getSite()} />
      </main>
      <Footer />
    </>
  );
}

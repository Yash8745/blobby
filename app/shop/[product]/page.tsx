import type { Metadata } from "next";
import Redirect from "@/src/components/Redirect";
import { getProducts, packPath } from "@/src/lib/catalog";

export const metadata: Metadata = { title: "Free resources · Blobby", robots: { index: false } };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProducts().map((p) => ({ product: p.slug }));
}

export default async function OldProduct({ params }: { params: Promise<{ product: string }> }) {
  return <Redirect to={packPath((await params).product)} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Band from "@/src/components/Band";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import ReelResourceView from "@/src/components/ReelResourceView";
import { getResource, getResources } from "@/src/lib/catalog";
import { SITE_URL, shareCards } from "@/src/lib/share";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getResources().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const reel = getResource((await params).slug);
  if (!reel) return {};
  return {
    title: `${reel.title} · resources`,
    description: `The links from the Blobby reel: ${reel.resources.map((r) => r.title).join(", ")}.`,
    ...shareCards(`${SITE_URL}r/${reel.slug}/`),
  };
}

export default async function ReelResourcePage({ params }: Params) {
  const reel = getResource((await params).slug);
  if (!reel) notFound();
  return (
    <>
      <Header />
      <main>
        <Band tone="paper" pad="hero">
          <ReelResourceView reel={reel} />
        </Band>
      </main>
      <Footer />
    </>
  );
}

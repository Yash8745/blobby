import type { Metadata } from "next";

/** Absolute, so share cards never depend on how the base path was set. */
export const SITE_URL = "https://yash8745.github.io/sandbox-pages/";

const image = {
  url: `${SITE_URL}share.png`,
  width: 1200,
  height: 630,
  alt: "AI news, in 30 seconds. Blobby, a blue pixel mascot.",
};

/** Titles and descriptions are left out: Next fills them from each page's own. */
export function shareCards(url: string): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: { url, type: "website", siteName: "Blobby", images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

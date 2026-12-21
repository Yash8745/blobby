import type { Metadata } from "next";
import { SITE_URL, shareCards } from "@/src/lib/share";
import "@/src/styles/tokens.css";
import "@/src/styles/base.css";
import "@/src/styles/components.css";
import "@/src/styles/toy.css";
import "@/src/styles/reels.css";
import "@/src/styles/newsletter.css";
import "@/src/styles/sponsors.css";
import "@/src/styles/resources.css";
import "@/src/styles/shop.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://yash8745.github.io"),
  title: "Blobby: AI news in 30 seconds",
  description:
    "Short animated reels on what just happened in AI, with the receipts.",
  ...shareCards(SITE_URL),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

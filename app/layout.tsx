import type { Metadata } from "next";
import { SITE_URL, shareCards } from "@/src/lib/share";
import "@/src/styles/tokens.css";
import "@/src/styles/base.css";
import "@/src/styles/components.css";
import "@/src/styles/toy.css";
import "@/src/styles/newsletter.css";
import "@/src/styles/sponsors.css";
import "@/src/styles/resources.css";
import "@/src/styles/shop.css";
import "@/src/styles/pack.css";
import "@/src/styles/popup.css";
import "@/src/styles/depth.css";
import "@/src/styles/folder.css";
import "@/src/styles/motion.css";
import FolderTap from "@/src/components/FolderTap";
import ScrollCues from "@/src/components/ScrollCues";

export const metadata: Metadata = {
  metadataBase: new URL("https://yash8745.github.io"),
  title: "Blobby: free AI resources, and the links from every reel",
  description:
    "The sources from every Blobby reel on AI tools and news, and the kits and prompts behind them, free.",
  ...shareCards(SITE_URL),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <ScrollCues />
        <FolderTap />
      </body>
    </html>
  );
}

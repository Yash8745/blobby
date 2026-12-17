import type { Metadata } from "next";
import "@/src/styles/tokens.css";
import "@/src/styles/base.css";
import "@/src/styles/components.css";
import "@/src/styles/toy.css";
import "@/src/styles/reels.css";
import "@/src/styles/newsletter.css";
import "@/src/styles/sponsors.css";

export const metadata: Metadata = {
  title: "Blobby: AI news in 30 seconds",
  description:
    "Short animated reels on what just happened in AI, with the receipts.",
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

import type { Metadata } from "next";
import Redirect from "@/src/components/Redirect";

export const metadata: Metadata = { title: "Free resources · Blobby", robots: { index: false } };

export default function Resource() {
  return <Redirect to="/resource/free/" />;
}

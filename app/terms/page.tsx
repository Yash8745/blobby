import type { Metadata } from "next";
import PolicyPage from "@/src/components/PolicyPage";
import { withBase } from "@/src/lib/base";
import { getSite } from "@/src/lib/content";

export const metadata: Metadata = { title: "Terms · Blobby" };

export default function Terms() {
  const { email } = getSite();
  return (
    <PolicyPage title="Terms" updated="22 Dec 2026">
      <h2>What you buy</h2>
      <p>
        Packs in the shop are digital files: code, prompts and written guides. Nothing is shipped. Prices are in
        Indian rupees and are charged by Razorpay, our payment provider.
      </p>
      <h2>What you may do with the files</h2>
      <p>
        One purchase is for one person. You may use the files in your own projects, paid work included. You may not
        resell, share or publish the files themselves.
      </p>
      <h2>Third-party code</h2>
      <p>
        Some packs build on open-source projects. Those parts stay under their own licences, which come with the
        files and are listed on each product page.
      </p>
      <h2>If something does not work</h2>
      <p>
        The files are provided as described on the product page. If one does not work as described, see{" "}
        <a href={withBase("/refunds/")}>Refunds</a>.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${email}`}>{email}</a>. These terms are governed by the laws of
        India.
      </p>
    </PolicyPage>
  );
}

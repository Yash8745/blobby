import type { Metadata } from "next";
import PolicyPage from "@/src/components/PolicyPage";
import { withBase } from "@/src/lib/base";
import { getSite } from "@/src/lib/content";

export const metadata: Metadata = { title: "Delivery · Blobby" };

export default function Delivery() {
  const { email } = getSite();
  return (
    <PolicyPage title="Delivery" updated="22 Dec 2026">
      <p>Everything in the shop is a digital download. Nothing is shipped.</p>
      <h2>After you pay</h2>
      <p>
        Razorpay sends you to the <a href={withBase("/claim/")}>claim page</a>, where your download links appear
        within a minute. Your Razorpay receipt has your payment ID, so you can claim again from that page at any time.
      </p>
      <h2>Download links</h2>
      <p>
        Each link works for 72 hours. When one expires, claim again with the same payment ID for a fresh link. Each
        purchase can be downloaded 5 times in all; write to us if you need more.
      </p>
      <h2>Problems</h2>
      <p>
        No links after 10 minutes? Write to <a href={`mailto:${email}`}>{email}</a> with your payment ID.
      </p>
    </PolicyPage>
  );
}

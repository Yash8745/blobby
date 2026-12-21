import type { Metadata } from "next";
import PolicyPage from "@/src/components/PolicyPage";
import { getSite } from "@/src/lib/content";

export const metadata: Metadata = { title: "Refunds · Blobby" };

export default function Refunds() {
  const { email } = getSite();
  return (
    <PolicyPage title="Refunds" updated="22 Dec 2026">
      <p>
        Packs are digital files, delivered as soon as you pay, so purchases are not refunded. Free tiers let you try
        each pack before you buy.
      </p>
      <h2>If a file does not work</h2>
      <p>
        If a file does not work as its product page describes, write to <a href={`mailto:${email}`}>{email}</a> within
        7 days with your payment ID. We fix it and send you the new file. If we cannot fix it, we refund the payment
        to the method you paid with.
      </p>
      <h2>If you were charged and got no files</h2>
      <p>
        Write to us with your payment ID. We send your files, or refund you if we cannot.
      </p>
    </PolicyPage>
  );
}

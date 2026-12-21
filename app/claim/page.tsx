import type { Metadata } from "next";
import ClaimForm from "@/src/components/ClaimForm";
import PolicyPage from "@/src/components/PolicyPage";
import { withBase } from "@/src/lib/base";
import { getSite } from "@/src/lib/content";

export const metadata: Metadata = { title: "Get your files · Blobby", robots: { index: false } };

export default function Claim() {
  const { workerUrl = "", email } = getSite();
  return (
    <PolicyPage title="Get your files" updated="22 Dec 2026">
      <p>
        Paste the payment ID from your Razorpay receipt. Your download links appear here. See{" "}
        <a href={withBase("/delivery/")}>Delivery</a> for how long they last.
      </p>
      <ClaimForm workerUrl={workerUrl} />
      <p className="mono">
        Trouble? Write to <a href={`mailto:${email}`}>{email}</a> with your payment ID.
      </p>
    </PolicyPage>
  );
}

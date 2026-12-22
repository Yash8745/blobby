import type { Metadata } from "next";
import PolicyPage from "@/src/components/PolicyPage";
import { getSite } from "@/src/lib/content";

export const metadata: Metadata = { title: "No refunds · Blobby" };

export default function Refunds() {
  const { email } = getSite();
  return (
    <PolicyPage title="No refunds" updated="23 Dec 2026">
      <p>
        All sales are final. Packs are digital files, delivered as soon as you pay, so we do not give refunds. Try the
        free version of a pack before you buy.
      </p>
      <h2>If a file is broken or missing</h2>
      <p>
        Write to <a href={`mailto:${email}`}>{email}</a> with your payment ID and we send you a working file.
      </p>
      <p>This does not limit any right the law gives you.</p>
    </PolicyPage>
  );
}

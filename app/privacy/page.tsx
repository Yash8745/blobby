import type { Metadata } from "next";
import PolicyPage from "@/src/components/PolicyPage";
import { getSite } from "@/src/lib/content";

export const metadata: Metadata = { title: "Privacy · Blobby" };

export default function Privacy() {
  const { email } = getSite();
  return (
    <PolicyPage title="Privacy" updated="23 Dec 2026">
      <h2>This site</h2>
      <p>
        The site sets no cookies and runs no analytics of its own. It is hosted on GitHub Pages, which keeps its own
        server logs.
      </p>
      <h2>Newsletter</h2>
      <p>
        If you sign up, or give your email when you take a free pack, your email address is held by Kit, our newsletter service, and used only to send the
        weekly AI email and news about packs. Every email has an unsubscribe link.
      </p>
      <h2>Purchases</h2>
      <p>
        Razorpay processes payments. We never see your card or UPI details. Razorpay shares your payment ID, email
        and the item bought with us. Our download server stores the payment ID, the item and a download count, to
        deliver your files and help if something goes wrong.
      </p>
      <h2>Your data</h2>
      <p>
        To see or delete what we hold about you, write to <a href={`mailto:${email}`}>{email}</a>.
      </p>
    </PolicyPage>
  );
}

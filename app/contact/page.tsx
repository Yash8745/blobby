import type { Metadata } from "next";
import PolicyPage from "@/src/components/PolicyPage";
import { getSite } from "@/src/lib/content";
import { linkProps } from "@/src/lib/link";

export const metadata: Metadata = { title: "Contact · Blobby" };

export default function Contact() {
  const { email, instagramUrl, handle } = getSite();
  return (
    <PolicyPage title="Contact" updated="22 Dec 2026">
      <p>
        Email <a href={`mailto:${email}`}>{email}</a>. For an order, include your payment ID.
      </p>
      <p>
        Or message <a {...linkProps(instagramUrl)}>{handle}</a> on Instagram.
      </p>
    </PolicyPage>
  );
}

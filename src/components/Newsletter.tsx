import type { getSite } from "../lib/content";
import Band from "./Band";

export default function Newsletter({ site }: { site: ReturnType<typeof getSite> }) {
  const open = site.newsletterOpen;
  return (
    <Band tone="dark" pad="band">
      <div className="newsletter">
        <h2>Get the week&apos;s AI news in one email.</h2>
        <form {...(open && { method: "post", action: site.kitFormUrl })}>
          <label className="mono" htmlFor="newsletter-email">
            Email address
          </label>
          <div className="newsletter-row">
            <input
              id="newsletter-email"
              name="email_address"
              type="email"
              autoComplete="email"
              required
              disabled={!open}
              aria-describedby={open ? undefined : "newsletter-note"}
            />
            <button className="pill pill-light" type="submit" disabled={!open}>
              Subscribe
            </button>
          </div>
          {!open && <p id="newsletter-note">Newsletter opens soon</p>}
        </form>
      </div>
    </Band>
  );
}

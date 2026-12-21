import type { getSite } from "../lib/content";
import Band from "./Band";

type Props = {
  site: ReturnType<typeof getSite>;
  heading?: string;
};

export default function Newsletter({ site, heading = "Get the week's AI news in one email." }: Props) {
  const open = site.newsletterOpen;
  return (
    <Band tone="navy" pad="band" id="newsletter">
      <div className="newsletter">
        <h2>{heading}</h2>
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
            <button className="pill pill--brand" type="submit" disabled={!open}>
              Subscribe
            </button>
          </div>
          {!open && <p id="newsletter-note">Newsletter opens soon</p>}
        </form>
      </div>
    </Band>
  );
}

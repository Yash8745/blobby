import type { getSite } from "../lib/content";

type Props = { slug: string; name: string; site: ReturnType<typeof getSite> };

/** For a pack that is not out yet. */
export default function NotifyForm({ slug, name, site }: Props) {
  if (!site.newsletterOpen) {
    return (
      <p>
        New packs are announced on Instagram first.{" "}
        <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer">
          Follow {site.handle}
        </a>
      </p>
    );
  }
  const id = `notify-${slug}`;
  return (
    <form className="notify" method="post" action={site.kitFormUrl}>
      <label htmlFor={id}>Email me when the {name} is out</label>
      <div className="notify-row">
        <input id={id} name="email_address" type="email" autoComplete="email" required aria-describedby={`${id}-note`} />
        <button className="pill pill--brand" type="submit">
          Tell me
        </button>
      </div>
      <p id={`${id}-note`} className="popup-note">
        This also signs you up for our weekly AI email. Unsubscribe any time.
      </p>
    </form>
  );
}

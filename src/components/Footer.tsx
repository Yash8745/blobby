import { withBase } from "../lib/base";
import { getSite } from "../lib/content";
import { linkProps } from "../lib/link";
import Band from "./Band";
import Pill from "./Pill";

const POLICIES = [
  ["Terms", "/terms/"],
  ["Privacy", "/privacy/"],
  ["No refunds", "/refunds/"],
  ["Delivery", "/delivery/"],
  ["Contact", "/contact/"],
] as const;

export default function Footer() {
  const { instagramUrl, handle, email } = getSite();
  return (
    <footer>
      <Band tone="navy" pad="footer">
        <div className="footer">
          <div>
            <h2>New reels land on Instagram first.</h2>
            <Pill href={instagramUrl} variant="plain">
              Follow {handle}
            </Pill>
          </div>
          <nav aria-label="Site">
            <ul className="footer-links">
              <li>
                <a className="text-link" href={withBase("/resource/free/")}>Free resources</a>
              </li>
              <li>
                <a className="text-link" href={withBase("/r/")}>Reel links</a>
              </li>
              <li>
                <a className="text-link" href={withBase("/sponsors/")}>Sponsors</a>
              </li>
            </ul>
            <ul className="footer-links">
              {POLICIES.map(([name, path]) => (
                <li key={path}>
                  <a className="text-link" href={withBase(path)}>
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="footer-small">
          Message <a {...linkProps(instagramUrl)}>{handle}</a> on Instagram
          {email && (
            <>
              {" "}
              or email <a href={`mailto:${email}`}>{email}</a>
            </>
          )}
          .
        </p>
      </Band>
    </footer>
  );
}

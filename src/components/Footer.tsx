import { getSite } from "../lib/content";
import { linkProps } from "../lib/link";
import Band from "./Band";
import Pill from "./Pill";
import TextLink from "./TextLink";

export default function Footer() {
  const { instagramUrl, handle, email } = getSite();
  return (
    <footer>
      <Band tone="dark" pad="footer">
        <div className="footer">
          <h2>New reels land on Instagram first.</h2>
          <Pill href={instagramUrl} variant="light">
            Follow {handle}
          </Pill>
          <div className="footer-small">
            <TextLink href="/sponsors/">Sponsors</TextLink>
            <p>
              Contact: message <a {...linkProps(instagramUrl)}>{handle}</a> on Instagram
              {email && (
                <>
                  {" "}
                  or email <a href={`mailto:${email}`}>{email}</a>
                </>
              )}
            </p>
          </div>
        </div>
      </Band>
    </footer>
  );
}

import { withBase } from "../lib/base";
import { getSite } from "../lib/content";
import { linkProps } from "../lib/link";

/* A 10x10 pixel creature, drawn at 2px per pixel. */
function PixelIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d="M3 1h4v1h1v1h1v5H8v1H7V8H6v1H4V8H3v1H2V8H1V3h1V2h1z" />
      <path fill="var(--bg)" d="M3 4h1v2H3zM6 4h1v2H6z" />
    </svg>
  );
}

export default function Header() {
  const { handle, instagramUrl } = getSite();
  return (
    <header className="site-header">
      <div className="wrap">
        <a className="wordmark" href={withBase("/")}>
          <PixelIcon />
          Blobby
        </a>
        <a className="handle mono" {...linkProps(instagramUrl)}>
          {handle}
        </a>
      </div>
    </header>
  );
}

import { withBase } from "../lib/base";
import { getSite } from "../lib/content";
import { linkProps } from "../lib/link";

/* Pixel Blobby, traced from the first idle frame of the momo sprite (6x coordinates). */
function PixelIcon() {
  return (
    <svg width="28" height="20" viewBox="222 198 528 372" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#001e2f" d="M414 198H582V222H630V252H678V294H720V366H750V492H720V540H678V570H294V540H252V492H222V366H252V342H294V294H342V252H366V222H414Z" />
      <path fill="#06a5ed" d="M414 228H582V252H630V300H678V372H720V492H678V540H300V492H252V372H300V348H342V300H366V252H414Z" />
      <path fill="#1577ad" d="M300 492H678V540H300zM252 372H294V444H318V468H342V492H252z" />
      <path fill="#fff" d="M414 276h48v48h-48zM372 324h42v42h-42z" />
      <path fill="#001e2f" d="M552 366h30v78h-30zM630 366h30v78h-30z" />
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
        <nav className="site-nav" aria-label="Main">
          <a className="nav-link" href={withBase("/r/")}>
            Reels
          </a>
          <a className="nav-link" href={withBase("/shop/")}>
            Shop
          </a>
          <a className="nav-link" href={withBase("/sponsors/")}>
            Sponsors
          </a>
          <a className="nav-link nav-handle" {...linkProps(instagramUrl)}>
            {handle}
          </a>
        </nav>
      </div>
    </header>
  );
}

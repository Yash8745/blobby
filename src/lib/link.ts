import { withBase } from "./base";

/** Anchor attributes: web links open a new tab, root paths get the base path. */
export function linkProps(href: string): { href: string; target?: "_blank"; rel?: "noopener" } {
  if (/^https?:\/\//.test(href)) return { href, target: "_blank", rel: "noopener" };
  return { href: href.startsWith("/") ? withBase(href) : href };
}

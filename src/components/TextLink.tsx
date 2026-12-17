import type { ReactNode } from "react";
import { linkProps } from "../lib/link";

export default function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="text-link" {...linkProps(href)}>
      {children}
    </a>
  );
}

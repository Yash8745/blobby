import type { ReactNode } from "react";
import { linkProps } from "../lib/link";

type Props = {
  href: string;
  children: ReactNode;
  /** The pill's own colour: "light" is white, for dark bands. */
  variant: "light" | "dark";
};

export default function Pill({ href, children, variant }: Props) {
  return (
    <a className={`pill pill-${variant}`} {...linkProps(href)}>
      {children}
    </a>
  );
}

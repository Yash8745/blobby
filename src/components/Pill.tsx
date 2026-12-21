import type { ReactNode } from "react";
import { linkProps } from "../lib/link";

type Props = {
  href: string;
  children: ReactNode;
  /** brand: main action; buy: prices and checkout only; plain: secondary. */
  variant: "brand" | "buy" | "plain";
  label?: string;
};

export default function Pill({ href, children, variant, label }: Props) {
  return (
    <a className={`pill pill--${variant}`} aria-label={label} {...linkProps(href)}>
      {children}
    </a>
  );
}

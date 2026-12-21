import type { ReactNode } from "react";

type Props = {
  tone: "paper" | "sky" | "navy";
  pad?: "hero" | "band" | "footer";
  id?: string;
  className?: string;
  children: ReactNode;
};

export default function Band({ tone, pad = "band", id, className, children }: Props) {
  return (
    <section id={id} className={`band band-${tone} band-${pad}${className ? ` ${className}` : ""}`}>
      <div className="wrap">{children}</div>
    </section>
  );
}

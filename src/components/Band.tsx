import type { ReactNode } from "react";

type Props = {
  tone: "paper" | "sky" | "navy";
  pad?: "hero" | "band" | "footer";
  id?: string;
  children: ReactNode;
};

export default function Band({ tone, pad = "band", id, children }: Props) {
  return (
    <section id={id} className={`band band-${tone} band-${pad}`}>
      <div className="wrap">{children}</div>
    </section>
  );
}

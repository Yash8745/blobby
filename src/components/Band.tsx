import type { ReactNode } from "react";

type Props = {
  tone: "dark" | "light";
  pad: "hero" | "band" | "footer";
  id?: string;
  children: ReactNode;
};

export default function Band({ tone, pad, id, children }: Props) {
  return (
    <section id={id} className={`band band-${tone} band-${pad}`}>
      <div className="wrap">{children}</div>
    </section>
  );
}

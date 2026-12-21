import type { ReactNode } from "react";
import Band from "./Band";
import Footer from "./Footer";
import Header from "./Header";

export default function PolicyPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <Header />
      <main>
        <Band tone="paper" pad="hero">
          <article className="policy">
            <h1>{title}</h1>
            <p className="mono">Last updated {updated}</p>
            {children}
          </article>
        </Band>
      </main>
      <Footer />
    </>
  );
}

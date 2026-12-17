import type { Metadata } from "next";
import Header from "@/src/components/Header";
import Pill from "@/src/components/Pill";
import { withBase } from "@/src/lib/base";
import { ACTIONS, FRAME } from "@/src/toy/sprite";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  const { sheet, frames } = ACTIONS.ask;
  const column = frames[0] % FRAME.columns;
  const row = Math.floor(frames[0] / FRAME.columns);
  return (
    <>
      <Header />
      <main className="not-found">
        <div
          role="img"
          aria-label="Blobby with a question mark"
          className="not-found-blobby"
          style={{
            width: FRAME.width,
            height: FRAME.height,
            backgroundImage: `url(${withBase(`/sprites/${sheet}/atlas.png`)})`,
            backgroundPosition: `-${column * FRAME.width}px -${row * FRAME.height}px`,
          }}
        />
        <h1>Not here.</h1>
        <Pill href="/" variant="light">
          Back to Blobby
        </Pill>
      </main>
    </>
  );
}

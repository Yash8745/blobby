// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BlobbyToy from "../../src/toy/BlobbyToy";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const box = () => screen.getByRole("group", { name: /Blobby toy/ });
/** fireEvent returns false when the handler called preventDefault. */
const prevented = (el: Element, key: string) => !fireEvent.keyDown(el, { key });

describe("BlobbyToy", () => {
  it("shows the status line, readout, label and Play", () => {
    render(<BlobbyToy />);
    expect(screen.getByText("Blobby hops on his own. Steer him.")).toBeTruthy();
    expect(screen.getByText("news 000")).toBeTruthy();
    expect(screen.getByText("Blobby on the news feed")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  });

  it("puts the label and readout in one row under the frame", () => {
    render(<BlobbyToy />);
    const row = screen.getByText("news 000").parentElement!;
    expect(box().contains(row)).toBe(false);
    expect([...row.children].map((c) => c.textContent)).toEqual([
      "Blobby on the news feed",
      "news 000",
    ]);
  });

  it("takes keys only while playing and only on the box", () => {
    render(<BlobbyToy />);
    for (const key of ["ArrowLeft", "ArrowRight", " "]) {
      expect(prevented(box(), key)).toBe(false);
    }
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(document.activeElement).toBe(box());
    for (const key of ["ArrowLeft", "ArrowRight", " "]) {
      expect(prevented(box(), key)).toBe(true);
    }
    expect(prevented(box(), "Tab")).toBe(false);
    const stopButton = screen.getByRole("button", { name: "Stop" });
    expect(prevented(stopButton, " ")).toBe(false);
    fireEvent.click(stopButton);
    expect(prevented(box(), " ")).toBe(false);
  });

  it("leaves modified keys to the browser", () => {
    render(<BlobbyToy />);
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
      for (const key of ["ArrowLeft", "ArrowRight", " "]) {
        expect(fireEvent.keyDown(box(), { key, [modifier]: true })).toBe(true);
      }
    }
  });

  it("prefixes sprite URLs with the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/sandbox-pages");
    const { container } = render(<BlobbyToy />);
    const sprite = container.querySelector<HTMLElement>(".toy-sprite")!;
    expect(sprite.style.backgroundImage).toContain("/sandbox-pages/sprites/momo/atlas.png");
  });

  it("stays still with no Play pill under reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      addEventListener() {},
      removeEventListener() {},
    }));
    const raf = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);
    const { container } = render(<BlobbyToy />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(box().getAttribute("aria-label")).toBe("Blobby toy");
    expect(container.querySelector(".toy-sprite")).toBeTruthy();
    expect(raf).not.toHaveBeenCalled();
  });
});

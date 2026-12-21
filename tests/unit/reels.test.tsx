// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ReelCard from "../../src/components/ReelCard";
import LatestReel from "../../src/components/LatestReel";
import { getReels } from "../../src/lib/content";

const reels = getReels();
const first = reels[0];

let play: ReturnType<typeof vi.spyOn>;
let pause: ReturnType<typeof vi.spyOn>;
let observers: { callback: IntersectionObserverCallback; target?: Element }[] = [];

/** Stub matchMedia so only the listed queries match. */
function media(...matching: string[]) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matching.includes(query),
    addEventListener() {},
    removeEventListener() {},
  }));
}
const FINE = "(pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

function show(video: Element, ratio: number) {
  const observer = observers.find((o) => o.target === video)!;
  act(() =>
    observer.callback(
      [{ target: video, intersectionRatio: ratio, isIntersecting: ratio > 0 } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    ),
  );
}

beforeEach(() => {
  observers = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      record: (typeof observers)[number];
      constructor(callback: IntersectionObserverCallback) {
        this.record = { callback };
        observers.push(this.record);
      }
      observe(target: Element) {
        this.record.target = target;
      }
      disconnect() {
        this.record.target = undefined;
      }
    },
  );
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const video = () => screen.getByLabelText(`Preview of ${first.title}`) as HTMLVideoElement;

describe("LatestReel", () => {
  it("is the #reels section with one reel, the newest", () => {
    const { container } = render(<LatestReel />);
    expect(container.querySelector("section#reels")?.className).toContain("band-sky");
    expect(container.querySelectorAll("article.reel")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe(first.title);
  });

  it("sends visitors to Instagram for more reels, from a blue button", () => {
    render(<LatestReel />);
    const more = screen.getByRole("link", { name: "See more reels on Instagram" });
    expect(more.getAttribute("href")).toBe("https://www.instagram.com/blobby.ai/");
    expect(more.className).toContain("pill--brand");
    expect(more.className).toContain("pill--coin-shadow");
  });

  it("never plays the reel on this page", () => {
    const { container } = render(<LatestReel />);
    expect(screen.queryByRole("button", { name: /Play/ })).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: `Watch on Instagram: ${first.title}` }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(container.querySelectorAll("video")).toHaveLength(1);
  });
});

describe("ReelCard Instagram link", () => {
  it("opens the profile in a new tab when the reel has no link of its own", () => {
    const [reel] = getReels([{ ...first, instagramUrl: undefined }], "https://example.test/me/");
    render(<ReelCard reel={reel} />);
    const link = screen.getByRole("link", { name: `Watch on Instagram: ${first.title}` });
    expect(link.getAttribute("href")).toBe("https://example.test/me/");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener");
    expect(link.textContent).toBe("Watch on Instagram");
  });

  it("opens the reel itself when it has its own link", () => {
    const own = "https://example.test/reel/1/";
    const [reel] = getReels([{ ...first, instagramUrl: own }], "https://example.test/me/");
    render(<ReelCard reel={reel} />);
    expect(screen.getByRole("link", { name: `Watch on Instagram: ${first.title}` }).getAttribute("href")).toBe(own);
  });
});

describe("ReelCard text", () => {
  it("reads title, source, then month", () => {
    render(<ReelCard reel={first} />);
    const card = screen.getByRole("heading", { level: 3, name: first.title }).parentElement!;
    const [, title, source, month] = card.children;
    expect(title.textContent).toBe(first.title);
    expect(source.textContent).toBe(`from the source: ${first.source}`);
    expect(month.textContent).toBe(first.month);
  });
});

describe("ReelCard video", () => {
  it("is muted, inline, looping and loads only metadata", () => {
    render(<ReelCard reel={first} />);
    for (const name of ["muted", "playsinline", "loop"]) {
      expect(video().hasAttribute(name), name).toBe(true);
    }
    expect(video().getAttribute("preload")).toBe("metadata");
    expect(video().muted).toBe(true);
  });

  it("puts the base path on poster and preview", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby");
    render(<ReelCard reel={first} />);
    expect(video().getAttribute("poster")).toBe(`/blobby${first.poster}`);
    expect(video().getAttribute("src")).toBe(`/blobby${first.preview}`);
  });

  it("previews on hover with a fine pointer and ignores scrolling", () => {
    media(FINE);
    render(<ReelCard reel={first} />);
    expect(observers).toHaveLength(0);
    fireEvent.mouseEnter(video().parentElement!);
    expect(play).toHaveBeenCalledTimes(1);
    pause.mockClear();
    fireEvent.mouseLeave(video().parentElement!);
    expect(pause).toHaveBeenCalled();
  });

  it("previews on touch once 40% visible, not on emulated hover", () => {
    media();
    render(<ReelCard reel={first} />);
    fireEvent.mouseEnter(video().parentElement!);
    show(video(), 0.39);
    expect(play).not.toHaveBeenCalled();
    show(video(), 0.4);
    expect(play).toHaveBeenCalledTimes(1);
    pause.mockClear();
    show(video(), 0.3);
    expect(pause).toHaveBeenCalled();
  });

  it("never previews with reduced motion", () => {
    media(FINE, REDUCED);
    render(<ReelCard reel={first} />);
    fireEvent.mouseEnter(video().parentElement!);
    expect(play).not.toHaveBeenCalled();
  });
});

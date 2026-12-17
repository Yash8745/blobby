// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ReelCard from "../../src/components/ReelCard";
import ReelGrid from "../../src/components/ReelGrid";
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
const playButton = () => screen.getByRole("button", { name: `Play: ${first.title}` });
function open() {
  fireEvent.click(playButton());
  return screen.getByRole("dialog", { name: first.title });
}

describe("ReelGrid", () => {
  it("is the #reels section with the fixed heading and note", () => {
    const { container } = render(<ReelGrid />);
    expect(container.querySelector("section#reels")?.className).toContain("band-light");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Reels");
    expect(
      screen.getByText(
        "Reels preview on hover, or as you scroll on a phone. Press Play for the full reel, or find Blobby on Instagram.",
      ),
    ).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(reels.length);
  });

  it("shows title, month and source tag", () => {
    render(<ReelGrid />);
    expect(screen.getByRole("heading", { level: 3, name: first.title })).toBeTruthy();
    expect(screen.getAllByText(first.month).length).toBeGreaterThan(0);
    const tag = screen.getByText(`from the source: ${first.source}`);
    expect(tag.textContent?.startsWith("from the source:")).toBe(true);
  });
});

describe("ReelCard Instagram link", () => {
  it("offers to follow the profile when the reel has no link of its own", () => {
    const [reel] = getReels([{ ...first, instagramUrl: undefined }], "https://example.test/me/");
    render(<ReelCard reel={reel} onPlay={() => {}} />);
    const link = screen.getByRole("link", {
      name: "Follow on Instagram: opens the Blobby profile",
    });
    expect(link.textContent).toBe("Follow on Instagram");
    expect(link.getAttribute("href")).toBe("https://example.test/me/");
    expect(link.getAttribute("rel")).toBe("noopener");
  });

  it("opens the reel when it has its own link", () => {
    const own = "https://example.test/reel/1/";
    const [reel] = getReels([{ ...first, instagramUrl: own }], "https://example.test/me/");
    render(<ReelCard reel={reel} onPlay={() => {}} />);
    const link = screen.getByRole("link", { name: `Open on Instagram: ${first.title}` });
    expect(link.textContent).toBe("Open on Instagram");
    expect(link.getAttribute("href")).toBe(own);
  });
});

describe("ReelCard text", () => {
  it("reads title, source, then month beside the Instagram link", () => {
    render(<ReelGrid />);
    const card = screen.getByRole("heading", { level: 3, name: first.title }).parentElement!;
    const [, title, source, meta] = card.children;
    expect(title.textContent).toBe(first.title);
    expect(source.textContent).toBe(`from the source: ${first.source}`);
    expect(meta.textContent).toBe(`${first.month}Follow on Instagram`);
  });
});

describe("ReelCard video", () => {
  it("is muted, inline, looping and loads only metadata", () => {
    render(<ReelGrid />);
    for (const name of ["muted", "playsinline", "loop"]) {
      expect(video().hasAttribute(name), name).toBe(true);
    }
    expect(video().getAttribute("preload")).toBe("metadata");
    expect(video().muted).toBe(true);
  });

  it("puts the base path on poster, preview and full reel", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/sandbox-pages");
    render(<ReelGrid />);
    expect(video().getAttribute("poster")).toBe(`/sandbox-pages${first.poster}`);
    expect(video().getAttribute("src")).toBe(`/sandbox-pages${first.preview}`);
    expect(open().querySelector("video")?.getAttribute("src")).toBe(`/sandbox-pages${first.full}`);
  });

  it("previews on hover with a fine pointer and ignores scrolling", () => {
    media(FINE);
    render(<ReelGrid />);
    expect(observers).toHaveLength(0);
    fireEvent.mouseEnter(video());
    expect(play).toHaveBeenCalledTimes(1);
    pause.mockClear();
    fireEvent.mouseLeave(video());
    expect(pause).toHaveBeenCalled();
  });

  it("previews on touch once 40% visible, not on emulated hover", () => {
    media();
    render(<ReelGrid />);
    fireEvent.mouseEnter(video());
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
    render(<ReelGrid />);
    fireEvent.mouseEnter(video());
    expect(play).not.toHaveBeenCalled();
  });

  it("stops previews while the lightbox is open", () => {
    media();
    render(<ReelGrid />);
    show(video(), 1);
    play.mockClear();
    pause.mockClear();
    open();
    expect(pause).toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
  });
});

describe("Lightbox", () => {
  it("plays the full reel with controls and sound", () => {
    render(<ReelGrid />);
    const full = open().querySelector("video")!;
    expect(full.hasAttribute("controls")).toBe(true);
    expect(full.muted).toBe(false);
  });

  it("closes on Esc and returns focus to the Play button", () => {
    render(<ReelGrid />);
    open();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(playButton());
  });

  it("closes on the close button and returns focus", () => {
    render(<ReelGrid />);
    open();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(playButton());
  });

  it("wraps focus at both ends", () => {
    render(<ReelGrid />);
    const dialog = open();
    const guards = dialog.querySelectorAll<HTMLElement>("[data-guard]");
    const close = screen.getByRole("button", { name: "Close" });
    const full = dialog.querySelector("video")!;
    act(() => guards[1].focus());
    expect(document.activeElement).toBe(close);
    act(() => guards[0].focus());
    expect(document.activeElement).toBe(full);
  });

  it("locks page scroll only while open", () => {
    render(<ReelGrid />);
    open();
    expect(document.documentElement.style.overflow).toBe("hidden");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(document.documentElement.style.overflow).toBe("");
  });
});

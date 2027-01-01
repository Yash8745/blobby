// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ReelResourceCard from "../../src/components/ReelResourceCard";
import ReelResourceView from "../../src/components/ReelResourceView";
import ReelResourceIndex from "../../src/components/ReelResourceIndex";
import { getResource, getResources } from "../../src/lib/catalog";

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby"));
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("ReelResourceView", () => {
  it("shows the title and each resource with its source and reason", () => {
    const reel = getResource("map-file")!;
    render(<ReelResourceView reel={reel} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(reel.title);
    const list = screen.getByRole("list", { name: "Resources" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(reel.resources.length);
    reel.resources.forEach((r, i) => {
      const link = within(items[i]).getByRole("link", { name: r.title });
      expect(link.getAttribute("href")).toBe(r.url);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(items[i].textContent).toContain(r.source);
      expect(items[i].textContent).toContain(r.why);
    });
  });

  it("links the reel's own Instagram post", () => {
    render(<ReelResourceView reel={getResource("map-file")!} />);
    const link = screen.getByRole("link", { name: "Watch on Instagram" });
    expect(link.getAttribute("href")).toBe("https://www.instagram.com/reel/DhOMjVkhV8l/");
  });

  it("says it opens the profile when the reel has no link yet", () => {
    const reel = { ...getResource("prove-it")!, instagramUrl: "https://www.instagram.com/blobby.ai/", hasOwnLink: false };
    render(<ReelResourceView reel={reel} />);
    const link = screen.getByRole("link", { name: "Open the profile on Instagram" });
    expect(link.getAttribute("href")).toBe("https://www.instagram.com/blobby.ai/");
  });

  it("ends with a red button to the free resources, with no price", () => {
    render(<ReelResourceView reel={getResource("map-file")!} />);
    const buy = screen.getByRole("link", { name: "Get free resources" });
    expect(buy.getAttribute("href")).toBe("/blobby/resource/free/");
    expect(buy.className).toContain("pill--free");
  });

  it("sends that button to the reel's product when it names one", () => {
    const reel = { ...getResource("map-file")!, product: "reel-kit" };
    render(<ReelResourceView reel={reel} />);
    expect(screen.getByRole("link", { name: "Get free resources" }).getAttribute("href")).toBe(
      "/blobby/resource/reel-kit/",
    );
  });
});

describe("ReelResourceIndex", () => {
  it("lists every reel newest first, each linking to its page", () => {
    render(<ReelResourceIndex reels={getResources()} />);
    const hrefs = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"))
      .filter((h) => h?.startsWith("/blobby/r/"));
    expect(hrefs).toEqual([
      "/blobby/r/mario-no-back/", "/blobby/r/kart-rival/", "/blobby/r/robot-2027/", "/blobby/r/jackhammer/", "/blobby/r/seven-eras/", "/blobby/r/ai-bosses/", "/blobby/r/six-terms/", "/blobby/r/robot-cat/", "/blobby/r/seed-42/", "/blobby/r/claude-revenge/", "/blobby/r/claude-scanner/", "/blobby/r/musk-deadline/", "/blobby/r/one-gram-jumper/", "/blobby/r/paper-06-doom/", "/blobby/r/model-7-coverup/", "/blobby/r/ai-wedding-photos/", "/blobby/r/ten-words/", "/blobby/r/new-year-fireworks/", "/blobby/r/paper-05-blackmail/", "/blobby/r/robot-bird/", "/blobby/r/real-or-ai/", "/blobby/r/kling-one-prompt/", "/blobby/r/paper-04-ai-town/", "/blobby/r/xqc-kurzgesagt/", "/blobby/r/google-simulation/", "/blobby/r/one-dollar-genius/", "/blobby/r/figure-loop/",
      "/blobby/r/51-models/", "/blobby/r/ai-shop/", "/blobby/r/paper-03-owl-numbers/",
      "/blobby/r/santa-workshop/", "/blobby/r/santa-real/", "/blobby/r/paper-02-robot-fire/",
      "/blobby/r/road-to-10k/", "/blobby/r/creators-disagree/", "/blobby/r/paper-01-hide-seek/", "/blobby/r/ai-wedding/",
      "/blobby/r/claude-puzzle/", "/blobby/r/not-filmed/", "/blobby/r/claude-block/", "/blobby/r/claude-3d-builds/",
      "/blobby/r/prove-it/", "/blobby/r/banned-comments/", "/blobby/r/map-file/"]);
  });
});

describe("ReelResourceCard", () => {
  it("names the reel in its link and shows its cover", () => {
    const reel = getResource("banned-comments")!;
    const { container } = render(<ReelResourceCard reel={reel} />);
    expect(screen.getByRole("link", { name: new RegExp(reel.title) })).toBeTruthy();
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "/blobby/reels/banned-comments/cover.jpg",
    );
  });

  it("counts one link as one link", () => {
    const { container } = render(<ReelResourceCard reel={getResource("51-models")!} />);
    expect(container.textContent).toContain("1 link, ");
  });

  it("opens like a folder: its first three resources sit behind the cover", () => {
    const reel = getResource("banned-comments")!;
    const { container } = render(<ReelResourceCard reel={reel} />);
    const titles = [...container.querySelectorAll(".folder-sheet-title")].map((t) => t.textContent);
    expect(titles).toEqual(reel.resources.slice(0, 3).map((r) => r.title));
    expect(container.querySelector(".folder-face img")).not.toBeNull();
    expect(container.querySelector(".folder-sheets")?.getAttribute("aria-hidden")).toBe("true");
  });
});

// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NotFound, { metadata as notFoundMetadata } from "../../app/not-found";
import Sponsors from "../../app/sponsors/page";
import Header from "../../src/components/Header";
import { getStats } from "../../src/lib/content";

vi.mock("../../src/lib/content", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/lib/content")>();
  return { ...actual, getStats: vi.fn(actual.getStats) };
});

const real = await vi.importActual<typeof import("../../src/lib/content")>(
  "../../src/lib/content",
);
const fallback = "Numbers are published from 1,000 followers. Ask for the latest.";
const items = ["Followers", "Views", "Reels", "Countries"].map((label) => ({
  label,
  value: `value of ${label}`,
  asOf: "2026-12-17",
}));
const statsAt = (followers: number) =>
  real.getStats({ minFollowersToShow: 1000, followers, items });

beforeEach(() => {
  vi.mocked(getStats).mockImplementation(real.getStats);
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("Sponsors", () => {
  it("has one accented word in the h1", () => {
    render(<Sponsors />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe("Put your product in front of people who follow AI.");
    expect(h1.querySelector(".accent")?.textContent).toBe("AI.");
  });

  it("shows only the fallback line at 3 followers", () => {
    vi.mocked(getStats).mockReturnValue(statsAt(3));
    const { container } = render(<Sponsors />);
    expect(screen.getByText(fallback)).toBeTruthy();
    expect(container.querySelectorAll(".stat")).toHaveLength(0);
    expect(container.textContent).not.toContain("value of");
    expect(container.textContent).not.toContain("as of");
  });

  it("shows four dated stats at 1,000 followers", () => {
    vi.mocked(getStats).mockReturnValue(statsAt(1000));
    const { container } = render(<Sponsors />);
    const stats = [...container.querySelectorAll(".stat")];
    expect(stats).toHaveLength(4);
    for (const [i, stat] of stats.entries()) {
      expect(stat.textContent).toContain(items[i].label);
      expect(stat.textContent).toContain(items[i].value);
      expect(stat.textContent).toContain("as of 17 Dec 2026");
    }
    expect(screen.queryByText(fallback)).toBeNull();
  });

  it("asks about a slot by email, at the top and the bottom", () => {
    render(<Sponsors />);
    const pills = screen.getAllByRole("link", { name: "Ask about a slot" });
    expect(pills).toHaveLength(2);
    for (const pill of pills) {
      expect(pill.getAttribute("href")).toBe(
        "mailto:narangyash.works@gmail.com?subject=Blobby%20sponsorship",
      );
      expect(pill.getAttribute("target")).toBeNull();
    }
  });

  it("has three format cards in order with their prices", () => {
    const { container } = render(<Sponsors />);
    const cards = [...container.querySelectorAll<HTMLElement>(".format")];
    expect(cards.map((c) => within(c).getByRole("heading").textContent)).toEqual([
      "Dedicated reel",
      "Mention",
      "Newsletter slot",
    ]);
    expect(cards[2].textContent).toContain("coming soon");
  });

  it("lists the four steps, the rules and the questions", () => {
    const { container } = render(<Sponsors />);
    expect([...container.querySelectorAll(".steps li")].map((li) => li.textContent)).toEqual([
      "Send a brief",
      "Approve the script",
      "The reel goes live",
      "Results at 72 hours",
    ]);
    expect(screen.getByText("We only sponsor products we have tried.")).toBeTruthy();
    expect(
      screen.getByText("Sponsored reels carry Instagram's paid partnership label."),
    ).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      expect.arrayContaining([
        "How long is a reel?",
        "Who writes it?",
        "Can I see results?",
        "What does it cost?",
      ]),
    );
  });
});

describe("Header", () => {
  it("links Sponsors under the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/sandbox-pages");
    render(<Header />);
    const link = screen.getByRole("link", { name: "Sponsors" });
    expect(link.getAttribute("href")).toBe("/sandbox-pages/sponsors/");
  });
});

describe("404", () => {
  it("has its own title", () => {
    expect(notFoundMetadata.title).toBe("Page not found");
  });

  it("shows Blobby asking, and a way home under the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/sandbox-pages");
    render(<NotFound />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Not here.");
    const home = screen.getByRole("link", { name: "Back to Blobby" });
    expect(home.getAttribute("href")).toBe("/sandbox-pages/");
    const blobby = screen.getByRole("img", { name: "Blobby with a question mark" });
    expect(blobby.style.backgroundImage).toContain(
      "/sandbox-pages/sprites/blobby-reactions/atlas.png",
    );
  });
});

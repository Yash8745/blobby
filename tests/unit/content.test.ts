import { describe, expect, it } from "vitest";
import { getFormats, getReels, getSite, getStats } from "../../src/lib/content";

const site = {
  instagramUrl: "https://example.test/profile/",
  handle: "@someone",
  email: "a@example.test",
  kitFormUrl: "",
};

const reel = {
  slug: "one",
  title: "One",
  month: "Dec 2026",
  source: "Outlet",
  preview: "/reels/one/preview.mp4",
  poster: "/reels/one/poster.jpg",
};

const stat = { label: "Followers", value: "3", asOf: "2026-12-17" };
const stats = (followers: number, items: object[] = [stat]) => ({
  minFollowersToShow: 1000,
  followers,
  items: items as (typeof stat)[],
});

describe("getSite", () => {
  it("closes the newsletter when the form URL is empty", () => {
    expect(getSite(site).newsletterOpen).toBe(false);
  });

  it("opens the newsletter when the form URL is set", () => {
    expect(getSite({ ...site, kitFormUrl: "https://example.test/f" }).newsletterOpen).toBe(true);
  });
});

describe("getReels", () => {
  it("falls back to the profile URL", () => {
    const [card] = getReels([reel], site.instagramUrl);
    expect([card.instagramUrl, card.hasOwnLink]).toEqual([site.instagramUrl, false]);
  });

  it("keeps a reel's own Instagram URL", () => {
    const own = "https://example.test/reel/1/";
    const [card] = getReels([{ ...reel, instagramUrl: own }], site.instagramUrl);
    expect([card.instagramUrl, card.hasOwnLink]).toEqual([own, true]);
  });

  it("ships only posted reels, newest first, each with its own Instagram post", () => {
    const reels = getReels();
    expect(reels.map((r) => r.slug)).toEqual(["prove-it", "banned-comments", "map-file"]);
    expect(reels.map((r) => r.instagramUrl)).toEqual([
      "https://www.instagram.com/reel/DhOacm-Pjr9/",
      "https://www.instagram.com/reel/DhOTd8HK6ij/",
      "https://www.instagram.com/reel/DhOMjVkhV8l/",
    ]);
    for (const r of reels) {
      expect(r.hasOwnLink).toBe(true);
      expect([r.preview, r.poster]).toEqual([`/reels/${r.slug}/preview.mp4`, `/reels/${r.slug}/cover.jpg`]);
    }
  });
});

describe("getStats", () => {
  it("hides numbers at 3 followers", () => {
    expect(getStats(stats(3)).show).toBe(false);
  });

  it("shows numbers at 1000 followers", () => {
    expect(getStats(stats(1000)).show).toBe(true);
  });

  it("rejects a stat without a date, naming it, even while hidden", () => {
    const bad = stats(3, [stat, { label: "Reels per week", value: "21" }]);
    expect(() => getStats(bad)).toThrow("stat Reels per week has no asOf date");
  });

  it.each(["17-12-2026", "2026-12-7", "2026/12/17", "2026-13-01", "soon"])(
    "rejects the badly formed date %s, naming the stat",
    (asOf) => {
      const bad = stats(3, [{ label: "Followers", value: "3", asOf }]);
      expect(() => getStats(bad)).toThrow("stat Followers has a badly formed asOf date");
    },
  );

  it("ships only the two stats that have real values", () => {
    expect(getStats().items.map((i) => i.label)).toEqual([
      "Followers",
      "Avg views per reel (30 days)",
    ]);
  });
});

describe("getFormats", () => {
  it("keeps file order", () => {
    const formats = [
      { name: "B", what: "b", price: "on request" },
      { name: "A", what: "a", price: "coming soon" },
    ];
    expect(getFormats(formats).map((f) => f.name)).toEqual(["B", "A"]);
  });

  it("ships the format descriptions", () => {
    const [reel, , newsletter] = getFormats().map((f) => f.what);
    expect(reel).toBe("A full 30 s Blobby reel about the product, with sources shown on screen.");
    expect(newsletter).toBe("A slot in the weekly newsletter.");
  });

  it("ships the three formats", () => {
    expect(getFormats().map((f) => [f.name, f.price])).toEqual([
      ["Dedicated reel", "on request"],
      ["Mention", "on request"],
      ["Newsletter slot", "coming soon"],
    ]);
  });
});

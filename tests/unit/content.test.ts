import { describe, expect, it } from "vitest";
import { getFormats, getSite, getStats } from "../../src/lib/content";

const site = {
  instagramUrl: "https://example.test/profile/",
  handle: "@someone",
  email: "a@example.test",
  kitFormUrl: "",
  freeByEmail: false,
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
    expect(reel).toBe("A full 30-second Blobby reel about the product, with sources shown on screen.");
    expect(newsletter).toBe("A slot in the weekly newsletter.");
  });

  it("ships the three formats", () => {
    expect(getFormats().map((f) => [f.name, f.price])).toEqual([
      ["Dedicated reel", "Price on request"],
      ["Mention", "Price on request"],
      ["Newsletter slot", "Coming soon"],
    ]);
  });
});

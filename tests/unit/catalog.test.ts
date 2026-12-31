import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import resourcesFile from "../../content/resources.json";
import productsFile from "../../content/products.json";
import {
  getProduct,
  getProducts,
  getResource,
  getResources,
  validateCatalog,
  type Product,
  type ReelResources,
} from "../../src/lib/catalog";

const TODAY = "2026-12-22";

const reel = (over: Partial<ReelResources> = {}): ReelResources => ({
  slug: "one",
  title: "One",
  postedOn: "2026-12-22",
  resources: [
    { kind: "talk", title: "A talk", url: "https://example.test/t", source: "Example", why: "Because." },
  ],
  ...over,
});

const product = (tiers: Product["tiers"], slug = "kit"): Product => ({
  slug,
  name: "Kit",
  headline: "Do it",
  cover: "/c.jpg",
  coverAlt: "A kit",
  summary: "A kit.",
  tiers: tiers.some((t) => t.name === "Free") ? tiers : [{ name: "Free", status: "soon", includes: [] }, ...tiers],
  notices: [],
});

describe("shipped catalog", () => {
  it("validates", () => {
    expect(
      validateCatalog(resourcesFile as ReelResources[], productsFile as unknown as Product[], TODAY),
    ).toEqual([]);
  });

  it("lists the reels newest first", () => {
    expect(getResources().map((r) => r.slug)).toEqual(["mario-no-back", "kart-rival", "jackhammer", "seven-eras", "ai-bosses", "robot-2027", "six-terms", "robot-cat", "seed-42", "claude-revenge", "claude-scanner", "musk-deadline", "one-gram-jumper", "paper-06-doom", "model-7-coverup", "ai-wedding-photos", "ten-words", "new-year-fireworks", "paper-05-blackmail", "robot-bird", "real-or-ai", "kling-one-prompt", "paper-04-ai-town", "xqc-kurzgesagt", "google-simulation", "one-dollar-genius", "figure-loop", "51-models", "ai-shop", "paper-03-owl-numbers", "santa-workshop", "santa-real", "paper-02-robot-fire", "road-to-10k", "creators-disagree", "paper-01-hide-seek", "ai-wedding", "claude-puzzle", "not-filmed", "claude-block", "claude-3d-builds", "prove-it", "banned-comments", "map-file"]);
    expect(getResources().find((r) => r.slug === "prove-it")?.instagramUrl).toBe(
      "https://www.instagram.com/reel/DhOacm-Pjr9/",
    );
    expect(getResources().find((r) => r.slug === "banned-comments")?.instagramUrl).toBe(
      "https://www.instagram.com/reel/DhOTd8HK6ij/",
    );
  });

  it("uses the reel's own link when it has one", () => {
    const r = getResource("map-file")!;
    expect(r.instagramUrl).toBe("https://www.instagram.com/reel/DhOMjVkhV8l/");
    expect(r.hasOwnLink).toBe(true);
  });

  it("falls back to the profile when a reel has no link yet", () => {
    const [r] = getResources([{ ...(resourcesFile as ReelResources[])[0], instagramUrl: undefined }]);
    expect(r.instagramUrl).toBe("https://www.instagram.com/blobby.ai/");
    expect(r.hasOwnLink).toBe(false);
  });

  it("ships a file for every free tier it links to", () => {
    const urls = getProducts().flatMap((p) => p.tiers.map((t) => t.freeUrl).filter((u) => u !== undefined));
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(existsSync(`public${url}`), url).toBe(true);
  });

  it("finds products by slug", () => {
    expect(getProducts().length).toBeGreaterThan(0);
    expect(getProduct("reel-kit")?.name).toBeTruthy();
    expect(getProduct("nope")).toBeUndefined();
    expect(getResource("nope")).toBeUndefined();
  });
});

describe("validateCatalog", () => {
  const errors = (resources: ReelResources[], products: Product[] = []) =>
    validateCatalog(resources, products, TODAY).join("\n");

  it("rejects duplicate reel slugs", () => {
    expect(errors([reel(), reel()])).toMatch(/duplicate.*one/);
  });

  it("rejects duplicate product slugs", () => {
    const p = product([{ name: "Full package", status: "soon", includes: [] }]);
    expect(errors([], [p, p])).toMatch(/duplicate.*kit/);
  });

  it("rejects a non-https resource URL", () => {
    const r = reel({
      resources: [{ kind: "repo", title: "R", url: "http://example.test", source: "S", why: "W" }],
    });
    expect(errors([r])).toMatch(/one.*https/);
  });

  it("rejects a badly formed postedOn", () => {
    expect(errors([reel({ postedOn: "22 Dec" })])).toMatch(/one.*postedOn/);
  });

  it("rejects a resource entry naming a missing product", () => {
    expect(errors([reel({ product: "ghost" })])).toMatch(/one.*ghost/);
  });

  it("rejects a live tier without a price", () => {
    const p = product([{ name: "Full package", status: "live", includes: [], buyUrl: "https://rzp.io/x" }]);
    expect(errors([], [p])).toMatch(/kit Full package.*price/);
  });

  it("rejects a live tier without a buy URL", () => {
    const p = product([{ name: "Full package", status: "live", includes: [], priceInr: 799 }]);
    expect(errors([], [p])).toMatch(/kit Full package.*buyUrl/);
  });

  it("rejects a free tier without a file", () => {
    const p = product([{ name: "Free", status: "free", includes: [] }]);
    expect(errors([], [p])).toMatch(/kit Free.*freeUrl/);
  });

  it("rejects a pack with no Free tier", () => {
    expect(errors([], [{ ...product([]), tiers: [] }])).toMatch(/kit.*Free tier/);
  });

  it("rejects a regular price without a launch end date", () => {
    const p = product([{ name: "Full package", status: "soon", includes: [], priceInr: 799, regularPriceInr: 1299 }]);
    expect(errors([], [p])).toMatch(/kit Full package.*launchEndsOn/);
  });

  it("rejects a launch price that has ended", () => {
    const p = product([
      { name: "Full package", status: "soon", includes: [], priceInr: 799, regularPriceInr: 1299, launchEndsOn: "2026-12-01" },
    ]);
    expect(errors([], [p])).toMatch(/kit Full package.*ended/);
  });

  it("accepts a launch price that is still running", () => {
    const p = product([
      { name: "Full package", status: "soon", includes: [], priceInr: 799, regularPriceInr: 1299, launchEndsOn: "2027-01-15" },
    ]);
    expect(errors([], [p])).toBe("");
  });
});

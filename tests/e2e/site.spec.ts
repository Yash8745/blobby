import { expect, test, type Page } from "@playwright/test";

const BASE = "/blobby/";
const BAD = "no-such-page/";

/** Collects everything that went wrong or was fetched while a page is open. */
function watch(page: Page) {
  const errors: string[] = [];
  const failed: string[] = [];
  const loaded: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${message.text()} ${message.location().url}`);
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("requestfailed", (request) => {
    const reason = request.failure()?.errorText;
    // Chrome drops a video request once it has the metadata it asked for.
    if (reason === "net::ERR_ABORTED" && request.url().endsWith(".mp4")) return;
    failed.push(`${reason} ${request.url()}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
    else loaded.push(new URL(response.url()).pathname);
  });
  return { errors, failed, loaded };
}

/** Fonts in, posters decoded, network quiet. */
async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.querySelectorAll("video[poster]")].map((video) => {
        const image = new Image();
        image.src = (video as HTMLVideoElement).poster;
        return image.decode();
      }),
    );
  });
}

for (const path of ["", "sponsors/", "r/", "r/map-file/", "r/banned-comments/", "r/prove-it/"]) {
  test(`/${path} has no console errors or failed requests`, async ({ page }) => {
    const seen = watch(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await settle(page);
    expect(seen.errors).toEqual([]);
    expect(seen.failed).toEqual([]);
    expect(seen.loaded.filter((url) => !url.startsWith(BASE))).toEqual([]);
  });
}

test("a reel slug that does not exist shows the 404 with a way to every reel", async ({ page }) => {
  const response = await page.goto("r/not-a-reel/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Not here.");
  await expect(page.getByRole("link", { name: "See every reel's links" })).toHaveAttribute(
    "href",
    "/blobby/r/",
  );
});

test("a bad path shows the 404 page and nothing else fails", async ({ page }) => {
  const seen = watch(page);
  const response = await page.goto(BAD);
  expect(response?.status()).toBe(404);
  await settle(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Not here.");
  await expect(page).toHaveTitle("Page not found");
  // Only the missing document itself may be reported.
  expect(seen.errors.filter((error) => !error.endsWith(BAD))).toEqual([]);
  expect(seen.failed).toEqual([`404 ${response?.url()}`]);
});

for (const [path, title] of [
  ["", "Blobby: links from every reel, and the kits behind them"],
  ["sponsors/", "Sponsor Blobby"],
]) {
  test(`/${path} has share tags and a served share image`, async ({ page, request }) => {
    await page.goto(path);
    const meta = (key: string) =>
      page.locator(`meta[property="${key}"], meta[name="${key}"]`).getAttribute("content");
    const site = "https://yash8745.github.io/blobby/";
    const description = await meta("description");
    expect(await meta("og:url")).toBe(site + path);
    for (const card of ["og", "twitter"]) {
      expect(await meta(`${card}:title`)).toBe(title);
      expect(await meta(`${card}:description`)).toBe(description);
      expect(await meta(`${card}:image`)).toBe(`${site}share.png`);
    }
    expect(await meta("twitter:card")).toBe("summary_large_image");
    expect((await request.get("share.png")).status()).toBe(200);
  });
}

test("every internal link answers 200", async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of ["", "sponsors/", "r/map-file/", "shop/", "shop/reel-kit/", "claim/", BAD]) {
    await page.goto(path);
    const hrefs = await page
      .locator("a[href]")
      .evaluateAll((anchors) => anchors.map((a) => (a as HTMLAnchorElement).href));
    const origin = new URL(page.url()).origin;
    for (const href of hrefs) {
      const url = new URL(href);
      if (url.origin !== origin) continue;
      expect(url.pathname.startsWith(BASE), href).toBe(true);
      if (url.hash && url.pathname === new URL(page.url()).pathname) {
        await expect(page.locator(url.hash)).toHaveCount(1);
      }
      url.hash = "";
      links.add(url.href);
    }
  }
  expect(links.size).toBeGreaterThanOrEqual(2);
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
});

test("fonts, sprites and a poster load under the base path", async ({ page }) => {
  const seen = watch(page);
  await page.goto("");
  await settle(page);
  for (const file of [
    "sprites/momo/atlas.png",
    "sprites/momo-left/atlas.png",
    "sprites/blobby-reactions/atlas.png",
    "sprites/blobby-reactions-left/atlas.png",
    "reels/prove-it/cover.jpg", // the newest reel in content/reels.json
  ]) {
    expect(seen.loaded).toContain(BASE + file);
  }
  const fonts = seen.loaded.filter((url) => url.endsWith(".ttf"));
  expect(fonts.length).toBeGreaterThanOrEqual(2);
  expect(fonts.every((url) => url.startsWith(BASE))).toBe(true);
  const faces = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, "")),
  );
  expect(faces).toEqual(expect.arrayContaining(["Pixelify Sans", "Atkinson Hyperlegible Next"]));
});

const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

test("Space scrolls the page while the toy is idle", async ({ page }) => {
  await page.goto("");
  await settle(page);
  expect(await scrollY(page)).toBe(0);
  await page.keyboard.press("Space");
  await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
});

test("while playing, the keys move Blobby and leave the page still", async ({ page }) => {
  await page.goto("");
  await settle(page);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  const box = page.getByRole("group", { name: /Blobby toy/ });
  await box.focus();
  await expect(box).toBeFocused();
  const sprite = page.locator(".toy-sprite");
  const left = () => sprite.evaluate((el) => parseFloat((el as HTMLElement).style.left));
  const bottom = () => sprite.evaluate((el) => parseFloat((el as HTMLElement).style.bottom));

  // Idle walking may have left him at the right edge: make room first.
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(600);
  await page.keyboard.up("ArrowLeft");

  const before = await left();
  const scrolled = await scrollY(page);
  await page.keyboard.down("ArrowRight");
  await expect.poll(left).toBeGreaterThan(before + 40);
  await page.keyboard.up("ArrowRight");

  await page.keyboard.press("Space");
  await expect.poll(bottom).toBeGreaterThan(10);
  expect(await scrollY(page)).toBe(scrolled);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("a card video plays once it is scrolled into view", async ({ page }) => {
    await page.goto("");
    await settle(page);
    const video = page.locator(".reel video").first();
    const paused = () => video.evaluate((v) => (v as HTMLVideoElement).paused);
    const time = () => video.evaluate((v) => (v as HTMLVideoElement).currentTime);
    expect(await paused()).toBe(true);
    await video.evaluate((v) => v.scrollIntoView({ block: "center" }));
    await expect.poll(paused).toBe(false);
    await expect.poll(time).toBeGreaterThan(0);
  });
});

const ROUTES = [
  "",
  "r/",
  "r/map-file/",
  "r/banned-comments/",
  "r/prove-it/",
  "shop/",
  "shop/reel-kit/",
  "shop/video-skill-pack/",
  "shop/job-search-pack/",
  "shop/linkedin-pack/",
  "sponsors/",
  "terms/",
  "privacy/",
  "refunds/",
  "delivery/",
  "contact/",
  "claim/",
];

for (const path of ROUTES) {
  test(`/${path} answers 200 and nothing scrolls sideways at 11 widths`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await settle(page);
    for (const width of [320, 360, 390, 640, 768, 899, 900, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `overflow at ${width}`).toBe(0);
    }
  });
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test.describe(`screenshots at ${width}`, () => {
    const phone = width < 768;
    test.use({ viewport: { width, height }, isMobile: phone, hasTouch: phone });

    for (const [name, path] of [
      ["home", ""],
      ["sponsors", "sponsors/"],
    ]) {
      test(name, async ({ page }) => {
        await page.goto(path);
        await settle(page);
        // Nothing may stick out sideways.
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBe(0);
        await page.screenshot({ path: `tests/e2e/shots/${name}-${width}.png`, fullPage: true });
      });
    }
  });
}

test("the pixel font is an accent: long headlines and prices use the reading font", async ({ page }) => {
  const family = (selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);
  await page.goto("");
  expect(await family(".wordmark")).toMatch(/^"?Pixelify Sans/);
  expect(await family(".hero h1")).toMatch(/^"?Atkinson Hyperlegible Next/);
  expect(await family(".cart-label-name")).toMatch(/^"?Pixelify Sans/);
  await page.goto("shop/reel-kit/");
  expect(await family(".price-main")).toMatch(/^"?Atkinson Hyperlegible Next/);
  expect(await family(".tier h2")).toMatch(/^"?Atkinson Hyperlegible Next/);
  await page.goto("r/map-file/");
  expect(await family("h1")).toMatch(/^"?Atkinson Hyperlegible Next/);
});

test("the header stays on screen after scrolling to the bottom", async ({ page }) => {
  await page.goto("shop/reel-kit/");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForFunction(() => document.documentElement.dataset.scrolled === "true");
  const box = await page.locator(".site-header").boundingBox();
  expect(box?.y).toBe(0);
  await expect(page.locator(".site-header").getByRole("link", { name: "Shop" })).toBeInViewport();
});

test("both Pro packs have a Buy button to their own checkout, and only they do", async ({ page }) => {
  for (const [slug, name] of [["reel-kit", "Reel kit"], ["video-skill-pack", "Video skill pack for Claude Code"]]) {
    await page.goto(`shop/${slug}/`);
    const buy = page.getByRole("link", { name: `Buy ${name} Pro for ₹599` });
    await expect(buy).toHaveAttribute("href", new RegExp(`/buy\\?item=${slug}:pro$`));
    await expect(page.locator(".pill--buy[href*='/buy?']")).toHaveCount(1);
  }
  await page.goto("shop/job-search-pack/");
  await expect(page.locator("a[href*='/buy?']")).toHaveCount(0);
});

test("Notify me opens in place without moving the page", async ({ page }) => {
  await page.goto("shop/reel-kit/");
  await page.evaluate(() => window.scrollTo(0, 200));
  const before = await page.evaluate(() => window.scrollY);
  await page.locator("details.notify summary").first().click();
  await expect(page.getByLabel("Email me when Ultra opens")).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  expect(page.url()).not.toContain("#");
});

test("Back to top returns to the start of the page", async ({ page }) => {
  await page.goto("shop/reel-kit/");
  await expect(page.getByRole("button", { name: "Back to top" })).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.getByRole("button", { name: "Back to top" }).click();
  await page.waitForFunction(() => window.scrollY < 1, undefined, { timeout: 5000 });
});

test("with reduced motion every section is fully visible at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("");
  const opacities = await page.evaluate(() =>
    [...document.querySelectorAll(".hero h1, .cart, .section-head")].map((el) => getComputedStyle(el).opacity),
  );
  expect(opacities.length).toBeGreaterThan(2);
  expect(new Set(opacities)).toEqual(new Set(["1"]));
});

test("home shows one reel that opens on Instagram, beside a way to the rest", async ({ page }) => {
  await page.goto("");
  await expect(page.locator("#reels article.reel")).toHaveCount(1);
  const watch = page.locator("#reels a.reel-media");
  await expect(watch).toHaveAttribute("href", /^https:\/\/www\.instagram\.com\//);
  await expect(watch).toHaveAttribute("target", "_blank");
  await expect(page.getByRole("link", { name: "See more reels on Instagram" })).toHaveAttribute(
    "href",
    "https://www.instagram.com/blobby.ai/",
  );
});

test("hovering a shop card fans its sheets up out of the top, like opening a folder", async ({ page }) => {
  await page.goto("shop/");
  const card = page.locator(".cart").first();
  const sheet = card.locator(".folder-sheet--2");
  const before = (await sheet.boundingBox())!.y;
  await card.hover();
  await expect.poll(async () => (await sheet.boundingBox())!.y).toBeLessThan(before - 40);
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await sheet.boundingBox())!.y).toBeGreaterThan(before - 5);
});

test("hovering a reel card shows its resources on the sheets", async ({ page }) => {
  await page.goto("r/");
  const card = page.locator(".reel-res-card").filter({ has: page.locator(".folder-sheet--2") }).first();
  await card.hover();
  const sheet = card.locator(".folder-sheet--2");
  await expect(sheet).toBeVisible();
  const face = (await card.locator(".folder-face").boundingBox())!;
  await expect.poll(async () => (await sheet.boundingBox())!.y).toBeLessThan(face.y - 20);
});

test("reel cards fill the row instead of leaving an empty column", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("r/");
  const wrap = (await page.locator(".reel-res-grid").boundingBox())!;
  const cards = page.locator(".reel-res-card");
  // The last row may be part-full; a whole empty column may not appear.
  const edges = await cards.evaluateAll((all) => all.map((card) => card.getBoundingClientRect().right));
  expect(wrap.x + wrap.width - Math.max(...edges)).toBeLessThan(8);
});

test.describe("folder cards on a touch screen", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("the first tap opens the folder, the second opens the page", async ({ page }) => {
    await page.goto("shop/");
    const card = page.locator(".cart").first();
    await card.scrollIntoViewIfNeeded();
    const sheet = card.locator(".folder-sheet--2");
    const before = (await sheet.boundingBox())!.y;
    await card.tap();
    await expect(card).toHaveAttribute("data-open", "true");
    await expect.poll(async () => (await sheet.boundingBox())!.y).toBeLessThan(before - 30);
    expect(page.url()).toMatch(/\/shop\/$/);
    await card.tap();
    await page.waitForURL(/\/shop\/reel-kit\/$/);
  });
});

test("Get free downloads a zip", async ({ page }) => {
  await page.goto("shop/reel-kit/");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Get free" }).click();
  expect((await download).suggestedFilename()).toBe("reel-kit-free.zip");
  expect(await (await download).failure()).toBeNull();
});

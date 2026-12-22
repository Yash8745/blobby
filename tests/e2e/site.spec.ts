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

for (const path of ["", "resource/free/", "resource/reel-kit/", "sponsors/", "r/", "r/map-file/", "r/banned-comments/", "r/prove-it/"]) {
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
  ["", "Blobby: free AI resources, and the links from every reel"],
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
  for (const path of ["", "sponsors/", "r/map-file/", "resource/free/", "resource/reel-kit/", "resource/welcome/", "claim/", BAD]) {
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

test("fonts, sprites and pictures load under the base path", async ({ page }) => {
  const seen = watch(page);
  await page.goto("");
  await settle(page);
  for (const file of [
    "sprites/momo/atlas.png",
    "sprites/momo-left/atlas.png",
    "sprites/blobby-reactions/atlas.png",
    "sprites/blobby-reactions-left/atlas.png",
    "packs/reel-kit.jpg",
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

  test("a sample video plays once it is scrolled into view, and a tap pauses it", async ({ page }) => {
    await page.goto("resource/reel-kit/");
    await settle(page);
    const video = page.locator(".sample video").first();
    const paused = () => video.evaluate((v) => (v as HTMLVideoElement).paused);
    const time = () => video.evaluate((v) => (v as HTMLVideoElement).currentTime);
    expect(await paused()).toBe(true);
    await video.evaluate((v) => v.scrollIntoView({ block: "center" }));
    await expect.poll(paused).toBe(false);
    await expect.poll(time).toBeGreaterThan(0);
    await page.locator(".sample").first().tap();
    await expect.poll(paused).toBe(true);
  });
});

const ROUTES = [
  "",
  "r/",
  "r/map-file/",
  "r/banned-comments/",
  "r/prove-it/",
  "resource/free/",
  "resource/welcome/",
  "resource/reel-kit/",
  "resource/video-skill-pack/",
  "resource/job-search-pack/",
  "resource/linkedin-pack/",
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
      ["free", "resource/free/"],
      ["pack", "resource/reel-kit/"],
      ["skill", "resource/video-skill-pack/"],
      ["sponsors", "sponsors/"],
    ]) {
      test(name, async ({ page }) => {
        // Sections hide until scrolled to; reduced motion shows them all.
        await page.emulateMedia({ reducedMotion: "reduce" });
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
  await page.goto("resource/reel-kit/");
  expect(await family(".price-main")).toMatch(/^"?Atkinson Hyperlegible Next/);
  expect(await family("#full h2")).toMatch(/^"?Atkinson Hyperlegible Next/);
  await page.goto("r/map-file/");
  expect(await family("h1")).toMatch(/^"?Atkinson Hyperlegible Next/);
});

test("the header stays on screen after scrolling to the bottom", async ({ page }) => {
  await page.goto("resource/reel-kit/");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForFunction(() => document.documentElement.dataset.scrolled === "true");
  const box = await page.locator(".site-header").boundingBox();
  expect(box?.y).toBe(0);
  await expect(page.locator(".site-header").getByRole("link", { name: "Free resources" })).toBeInViewport();
});

test("both full packages have a Buy button to their own checkout, and only they do", async ({ page }) => {
  for (const [slug, name] of [["reel-kit", "Reel kit"], ["video-skill-pack", "Video skill pack"]]) {
    await page.goto(`resource/${slug}/`);
    const buy = page.getByRole("link", { name: `Buy the full package for ₹599: ${name}` });
    await expect(buy).toHaveAttribute("href", new RegExp(`/buy\\?item=${slug}:pro$`));
    await expect(page.locator(".pill--buy[href*='/buy?']")).toHaveCount(1);
  }
  await page.goto("resource/job-search-pack/");
  await expect(page.locator("a[href*='/buy?']")).toHaveCount(0);
});

test("no price shows before a pack's own page", async ({ page }) => {
  for (const path of ["", "resource/free/", "r/map-file/"]) {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText("₹");
  }
});

for (const [from, to] of [
  ["shop/", "resource/free/"],
  ["shop/reel-kit/", "resource/reel-kit/"],
  ["resource/", "resource/free/"],
]) {
  test(`/${from} moves on to /${to}`, async ({ page }) => {
    await page.goto(from);
    await page.waitForURL(new RegExp(`/blobby/${to}$`));
    await expect(page.locator("h1")).toBeVisible();
  });
}

test("Back to top returns to the start of the page", async ({ page }) => {
  await page.goto("resource/reel-kit/");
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

test("hovering a pack fans its sheets up out of the top, like opening a folder", async ({ page }) => {
  await page.goto("resource/free/");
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
    await page.goto("resource/free/");
    const card = page.locator(".cart").first();
    await card.scrollIntoViewIfNeeded();
    const sheet = card.locator(".folder-sheet--2");
    const before = (await sheet.boundingBox())!.y;
    await card.tap();
    await expect(card).toHaveAttribute("data-open", "true");
    await expect.poll(async () => (await sheet.boundingBox())!.y).toBeLessThan(before - 30);
    expect(page.url()).toMatch(/\/resource\/free\/$/);
    await card.tap();
    await page.waitForURL(/\/resource\/reel-kit\/$/);
  });
});

test.describe("the free pop-up", () => {
  const KIT = "https://app.kit.com/forms/10348958/subscriptions";
  const button = (page: Page) => page.locator("main .pill--free").first();

  test("Just get it here downloads the zip, then offers the full package", async ({ page }) => {
    await page.goto("resource/reel-kit/");
    await button(page).click();
    const popup = page.getByRole("dialog");
    await expect(popup.getByLabel("Your email")).toBeVisible();
    const download = page.waitForEvent("download");
    await popup.getByRole("link", { name: "Just get it here" }).click();
    expect((await download).suggestedFilename()).toBe("reel-kit-free.zip");
    expect(await (await download).failure()).toBeNull();
    await expect(popup.getByRole("heading")).toHaveText("Your download has started");
    await popup.getByRole("link", { name: "See the full package" }).click();
    await expect(popup).toBeHidden();
    await expect(page.locator("#full h2")).toBeInViewport();
  });

  test("an email goes to the sign-up form, and the files still arrive", async ({ page }) => {
    let sent = "";
    await page.route(KIT, async (route) => {
      sent = route.request().postData() ?? "";
      await route.fulfill({ json: { status: "success" }, headers: { "access-control-allow-origin": "*" } });
    });
    await page.goto("resource/free/");
    await button(page).click();
    const popup = page.getByRole("dialog");
    await popup.getByLabel("Your email").fill("someone@example.test");
    const download = page.waitForEvent("download");
    await popup.locator("button[type=submit]").click();
    await download;
    expect(sent).toContain("someone@example.test");
  });

  test("a refused address says why, and Escape closes the pop-up", async ({ page }) => {
    await page.route(KIT, (route) =>
      route.fulfill({
        json: { status: "failed", errors: { messages: ["Email address is invalid"] } },
        headers: { "access-control-allow-origin": "*" },
      }),
    );
    await page.goto("resource/reel-kit/");
    await button(page).click();
    const popup = page.getByRole("dialog");
    await popup.getByLabel("Your email").fill("a@b");
    await popup.locator("button[type=submit]").click();
    await expect(popup.getByRole("alert")).toContainText("Email address is invalid");
    await page.keyboard.press("Escape");
    await expect(popup).toBeHidden();
    await expect(button(page)).toBeFocused();
  });

  for (const width of [320, 1280]) {
    test(`fits the screen at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto("resource/reel-kit/");
      await button(page).click();
      const box = (await page.getByRole("dialog").boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.y + box.height).toBeLessThanOrEqual(640);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `tests/e2e/shots/popup-${width}.png` });
    });
  }
});

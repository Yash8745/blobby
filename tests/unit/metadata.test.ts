import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { metadata as home } from "../../app/layout";
import { metadata as sponsors } from "../../app/sponsors/page";

const SITE = "https://yash8745.github.io/sandbox-pages/";
const image = {
  url: `${SITE}share.png`,
  width: 1200,
  height: 630,
  alt: "AI news, in 30 seconds. Blobby, a blue pixel mascot.",
};

describe("share metadata", () => {
  it("is based on the Pages host", () => {
    expect(String(home.metadataBase)).toBe("https://yash8745.github.io/");
  });

  it.each([
    ["home", home, SITE],
    ["sponsors", sponsors, `${SITE}sponsors/`],
  ])("gives %s Open Graph and Twitter cards", (_name, metadata, url) => {
    expect(metadata.openGraph).toMatchObject({ url, type: "website", images: [image] });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image", images: [image] });
  });

  it("gives the sponsors page its own description", () => {
    expect(sponsors.description).toBeTruthy();
    expect(sponsors.description).not.toBe(home.description);
  });

  it("ships the image at the size it declares", () => {
    const png = readFileSync(new URL("../../public/share.png", import.meta.url));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});

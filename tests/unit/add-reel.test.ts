import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { addReel } from "../../scripts/add-reel.mjs";

const FILES = [
  "content/resources.json",
  "tests/unit/catalog.test.ts",
  "tests/unit/resources-page.test.tsx",
  "tests/unit/newsletter.test.tsx",
];
const page = {
  slug: "zz-new-reel",
  title: "A new reel",
  postedOn: "2099-01-01",
  resources: [{ kind: "doc", title: "A doc", url: "https://example.test/d", source: "Example", why: "Because." }],
};

let root = "";
const read = (file: string) => readFileSync(join(root, file), "utf8");
const count = (text: string, part: string) => text.split(part).length - 1;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "add-reel-"));
  for (const file of FILES) cpSync(file, join(root, file));
  writeFileSync(join(root, "cover.jpg"), "jpg");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("add-reel", () => {
  it("puts a new reel at the top and leaves the other entries as they were", () => {
    const before = read(FILES[0]);
    expect(addReel(page, { root, cover: join(root, "cover.jpg") }).updated).toBe(false);
    const after = read(FILES[0]);
    expect(JSON.parse(after)[0]).toMatchObject({ slug: page.slug, poster: "/reels/zz-new-reel/cover.jpg" });
    expect(after.endsWith(before.slice(before.indexOf("  {")))).toBe(true);
    expect(after).toContain('      { "kind": "doc", "title": "A doc",');
    expect(existsSync(join(root, "public/reels/zz-new-reel/cover.jpg"))).toBe(true);
    expect(read(FILES[1])).toMatch(/toEqual\(\["zz-new-reel", "/);
    expect(read(FILES[2])).toContain('"/blobby/r/zz-new-reel/", "/blobby/r/');
    expect(read(FILES[3])).toMatch(/arrayContaining\(\[\s*"\/blobby\/r\/zz-new-reel\/",/);
  });

  it("updates a slug that exists instead of adding it twice", () => {
    addReel(page, { root });
    const lists = [1, 2, 3].map((i) => read(FILES[i]));
    expect(addReel({ ...page, title: "Renamed" }, { root }).updated).toBe(true);
    expect(count(read(FILES[0]), '"zz-new-reel"')).toBe(1);
    expect(JSON.parse(read(FILES[0]))[0].title).toBe("Renamed");
    expect([1, 2, 3].map((i) => read(FILES[i]))).toEqual(lists);
  });

  it("changes only the updated entry and keeps its Instagram link", () => {
    const before = read(FILES[0]);
    const old = JSON.parse(before).find((r: { instagramUrl?: string }) => r.instagramUrl);
    addReel({ slug: old.slug, title: "Renamed" }, { root });
    const after = JSON.parse(read(FILES[0]));
    expect(after).toEqual(JSON.parse(before).map((r: { slug: string }) => (r.slug === old.slug ? { ...r, title: "Renamed" } : r)));
    expect(count(read(FILES[0]), "\n")).toBe(count(before, "\n"));
  });

  it("writes nothing when the page is not valid", () => {
    const before = read(FILES[0]);
    const bad = { ...page, resources: [{ ...page.resources[0], url: "http://example.test" }] };
    expect(() => addReel(bad, { root })).toThrow(/https/);
    expect(read(FILES[0])).toBe(before);
  });
});

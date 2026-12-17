import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getReels } from "../../src/lib/content";

const file = (path: string) => readFileSync(new URL(`../../public${path}`, import.meta.url));

/** Top-level MP4 box names, in file order. */
function boxes(data: Buffer): string[] {
  const names: string[] = [];
  for (let at = 0; at + 8 <= data.length; ) {
    let size = data.readUInt32BE(at);
    names.push(data.toString("ascii", at + 4, at + 8));
    if (size === 1) size = Number(data.readBigUInt64BE(at + 8));
    if (size < 8) break;
    at += size;
  }
  return names;
}

describe.each(getReels())("media for $slug", (reel) => {
  it.each([
    ["preview", reel.preview, 1_500_000],
    ["full", reel.full, 8_000_000],
  ])("%s is within its size limit and starts fast", (_, path, limit) => {
    const data = file(path);
    expect(data.length).toBeGreaterThan(0);
    expect(data.length).toBeLessThanOrEqual(limit);
    const order = boxes(data);
    expect(order).toContain("moov");
    expect(order.indexOf("moov")).toBeLessThan(order.indexOf("mdat"));
  });

  it("has a JPEG poster", () => {
    expect([...file(reel.poster).subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  });
});

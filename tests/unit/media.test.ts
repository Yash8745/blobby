import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getProducts } from "../../src/lib/catalog";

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

const samples = getProducts().flatMap((product) => product.samples ?? []);

describe.each(samples)("sample $video", (sample) => {
  it("is small and starts fast", () => {
    const data = file(sample.video);
    expect(data.length).toBeLessThanOrEqual(500_000);
    const order = boxes(data);
    expect(order).toContain("moov");
    expect(order.indexOf("moov")).toBeLessThan(order.indexOf("mdat"));
  });

  it("has a JPEG poster", () => {
    expect([...file(sample.poster).subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  });
});

it.each(getProducts())("$slug has a JPEG picture", (product) => {
  expect([...file(product.cover).subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
});

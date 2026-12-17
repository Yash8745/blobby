import { describe, expect, it } from "vitest";
import { parseArgs } from "../../scripts/media-args.mjs";

describe("make-media arguments", () => {
  it("takes the poster at 0.5 s by default", () => {
    expect(parseArgs(["in.mp4", "a-slug"])).toEqual({
      input: "in.mp4",
      slug: "a-slug",
      posterAt: 0.5,
    });
  });

  it("accepts a poster time in seconds", () => {
    expect(parseArgs(["in.mp4", "a", "25.85"]).posterAt).toBe(25.85);
    expect(parseArgs(["in.mp4", "a", "0"]).posterAt).toBe(0);
  });

  it.each(["", "-1", "abc", "1s"])("rejects the poster time %j", (time) => {
    expect(() => parseArgs(["in.mp4", "a", time])).toThrow(/usage/);
  });

  it("rejects a missing input or an unsafe slug", () => {
    expect(() => parseArgs([])).toThrow(/usage/);
    expect(() => parseArgs(["in.mp4", "../x"])).toThrow(/usage/);
  });
});

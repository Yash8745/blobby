import { afterEach, describe, expect, it, vi } from "vitest";
import { withBase } from "../../src/lib/base";

describe("withBase", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("prefixes the configured base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/sandbox-pages");
    expect(withBase("/fonts/a.ttf")).toBe("/sandbox-pages/fonts/a.ttf");
  });

  it("returns the path unchanged when unset", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", undefined);
    expect(withBase("/fonts/a.ttf")).toBe("/fonts/a.ttf");
  });
});

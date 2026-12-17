// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import Header from "../../src/components/Header";

const shapes = (root: ParentNode) =>
  [...root.querySelectorAll("path")].map((p) => [p.getAttribute("fill"), p.getAttribute("d")]);

describe("app/icon.svg", () => {
  it("is the header's pixel mascot", () => {
    const file = readFileSync("app/icon.svg", "utf8");
    const icon = new DOMParser().parseFromString(file, "image/svg+xml");
    const { container } = render(<Header />);
    expect(shapes(icon)).toEqual(shapes(container));
    expect(shapes(icon).length).toBeGreaterThan(0);
  });
});

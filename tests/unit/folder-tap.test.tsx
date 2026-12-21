// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import FolderTap from "../../src/components/FolderTap";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function touch(isTouch: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === "(hover: none)" ? isTouch : false,
    addEventListener() {},
    removeEventListener() {},
  }));
}

function page() {
  return render(
    <>
      <a className="cart" href="#one">
        <span className="folder">One</span>
      </a>
      <a className="reel-res-card" href="#two">
        <span className="folder">Two</span>
      </a>
      <p>Elsewhere</p>
      <FolderTap />
    </>,
  );
}

const click = (el: Element) => !fireEvent.click(el); // true when the default was prevented

describe("FolderTap", () => {
  it("on a touch screen, the first tap opens the folder and the second follows the link", () => {
    touch(true);
    page();
    const one = screen.getByText("One").closest("a")!;
    expect(click(one)).toBe(true);
    expect(one.dataset.open).toBe("true");
    expect(click(one)).toBe(false);
  });

  it("opening one folder closes the other, and a tap elsewhere closes it", () => {
    touch(true);
    page();
    const one = screen.getByText("One").closest("a")!;
    const two = screen.getByText("Two").closest("a")!;
    click(one);
    click(two);
    expect(one.dataset.open).toBeUndefined();
    expect(two.dataset.open).toBe("true");
    click(screen.getByText("Elsewhere"));
    expect(two.dataset.open).toBeUndefined();
  });

  it("leaves clicks alone where there is a mouse to hover with", () => {
    touch(false);
    page();
    const one = screen.getByText("One").closest("a")!;
    expect(click(one)).toBe(false);
    expect(one.dataset.open).toBeUndefined();
  });
});

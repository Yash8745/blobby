// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ScrollCues from "../../src/components/ScrollCues";

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.scrolled;
});

function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
}

describe("ScrollCues", () => {
  it("hides Back to top at the top of the page", () => {
    scrollTo(0);
    const { container } = render(<ScrollCues />);
    expect((container.querySelector("button.to-top") as HTMLButtonElement).hidden).toBe(true);
    expect(document.documentElement.dataset.scrolled).toBeUndefined();
  });

  it("marks the page scrolled once it moves, and shows Back to top after one screen", () => {
    const { container } = render(<ScrollCues />);
    scrollTo(40);
    expect(document.documentElement.dataset.scrolled).toBe("true");
    expect((container.querySelector("button.to-top") as HTMLButtonElement).hidden).toBe(true);
    scrollTo(window.innerHeight + 10);
    expect(screen.getByRole("button", { name: "Back to top" }).hidden).toBe(false);
  });

  it("Back to top scrolls smoothly to the top", () => {
    const scroll = vi.fn();
    window.scrollTo = scroll as unknown as typeof window.scrollTo;
    render(
      <>
        <a className="wordmark" href="#start">
          Blobby
        </a>
        <ScrollCues />
      </>,
    );
    scrollTo(window.innerHeight + 10);
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(document.activeElement?.className).toBe("wordmark");
  });
});

// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "../../app/page";
import Newsletter from "../../src/components/Newsletter";
import { getSite } from "../../src/lib/content";

const base = { instagramUrl: "https://example.test/p", handle: "@p", email: "a@b.test", freeByEmail: false };
const closed = getSite({ ...base, kitFormUrl: "" });
const open = getSite({ ...base, kitFormUrl: "https://kit.test/forms/1/subscriptions" });

const input = () => screen.getByLabelText<HTMLInputElement>("Email address");
const button = () => screen.getByRole<HTMLButtonElement>("button", { name: "Subscribe" });

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("Newsletter", () => {
  it("has the heading and a required email field", () => {
    render(<Newsletter site={open} />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Get the week's AI news in one email.",
    );
    expect(input().type).toBe("email");
    expect(input().required).toBe(true);
  });

  it("is disabled and posts nowhere while closed", () => {
    const { container } = render(<Newsletter site={closed} />);
    expect(input().disabled).toBe(true);
    expect(button().disabled).toBe(true);
    expect(container.querySelector("[action]")).toBeNull();
    const note = screen.getByText("Newsletter opens soon");
    expect(input().getAttribute("aria-describedby")).toBe(note.id);
  });

  it("posts Kit's email field to the form URL when open", () => {
    const { container } = render(<Newsletter site={open} />);
    const form = container.querySelector("form");
    expect(form?.getAttribute("action")).toBe(open.kitFormUrl);
    expect(form?.getAttribute("method")).toBe("post");
    expect(input().name).toBe("email_address");
    expect(input().disabled).toBe(false);
    expect(button().disabled).toBe(false);
    expect(button().type).toBe("submit");
    expect(screen.queryByText("Newsletter opens soon")).toBeNull();
  });
});

describe("Home", () => {
  it("orders the home page: reel links, free resources, newsletter, footer", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby");
    render(<Home />);
    const headings = screen.getAllByRole("heading", { level: 2 }).filter((h) => !h.closest("dialog")).map((h) => h.textContent);
    expect(headings).toEqual([
      "Links from the latest reels",
      "Free resources",
      "Get the week's AI news in one email.",
      "New reels land on Instagram first.",
    ]);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(
      expect.arrayContaining([
        "/blobby/r/google-simulation/",
        "/blobby/r/one-dollar-genius/",
        "/blobby/r/paper-04-ai-town/",
        "/blobby/resource/reel-kit/",
        "/blobby/resource/linkedin-pack/",
      ]),
    );
  });
});

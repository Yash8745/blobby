// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Home from "../../app/page";
import Newsletter from "../../src/components/Newsletter";
import { getSite } from "../../src/lib/content";

const base = { instagramUrl: "https://example.test/p", handle: "@p", email: "a@b.test" };
const closed = getSite({ ...base, kitFormUrl: "" });
const open = getSite({ ...base, kitFormUrl: "https://kit.test/forms/1/subscriptions" });

const input = () => screen.getByLabelText<HTMLInputElement>("Email address");
const button = () => screen.getByRole<HTMLButtonElement>("button", { name: "Subscribe" });

afterEach(cleanup);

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
  it("puts the newsletter between the reels and the footer", () => {
    render(<Home />);
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      "Reels",
      "Get the week's AI news in one email.",
      "New reels land on Instagram first.",
    ]);
  });
});

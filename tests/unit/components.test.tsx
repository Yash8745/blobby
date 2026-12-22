// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Footer from "../../src/components/Footer";
import Header from "../../src/components/Header";
import Hero from "../../src/components/Hero";
import Pill from "../../src/components/Pill";
import TextLink from "../../src/components/TextLink";
import { getSite } from "../../src/lib/content";

const site = getSite();

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("Hero", () => {
  it("says what the site holds, with no accented phrase", () => {
    render(<Hero toy={null} />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe("Every link from the reels, and the kits behind them.");
    expect(h1.querySelector(".accent")).toBeNull();
  });

  it("sends people to the free resources first, in red, and to their reel second", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby");
    render(<Hero toy={null} />);
    const find = screen.getByRole("link", { name: "Find your reel" });
    expect(find.getAttribute("href")).toBe("/blobby/r/");
    const free = screen.getByRole("link", { name: "Get free resources" });
    expect(free.getAttribute("href")).toBe("/blobby/resource/free/");
    expect(free.className).toContain("pill--free");
  });

  it("renders the toy", () => {
    render(<Hero toy={<p>toy here</p>} />);
    expect(screen.getByText("toy here")).toBeTruthy();
  });
});

describe("Header", () => {
  it("links the wordmark under the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby");
    render(<Header />);
    const wordmark = screen.getByRole("link", { name: "Blobby" });
    expect(wordmark.getAttribute("href")).toBe("/blobby/");
  });

  it("shows the wordmark and the handle link", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Blobby" })).toBeTruthy();
    const handle = screen.getByRole("link", { name: site.handle });
    expect(handle.getAttribute("href")).toBe(site.instagramUrl);
  });
});

describe("Header nav", () => {
  it("links the free resources and Sponsors under the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby");
    render(<Header />);
    const nav = screen.getByRole("navigation");
    const hrefs = [...nav.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(["/blobby/resource/free/", "/blobby/sponsors/", site.instagramUrl]);
  });
});

describe("Pill", () => {
  it("marks buy buttons with their own class", () => {
    render(<Pill href="https://rzp.io/x" variant="buy">Buy</Pill>);
    expect(screen.getByRole("link").className).toContain("pill--buy");
  });

  it("renders brand and plain variants", () => {
    render(
      <>
        <Pill href="/a/" variant="brand">A</Pill>
        <Pill href="/b/" variant="plain">B</Pill>
      </>,
    );
    expect(screen.getByRole("link", { name: "A" }).className).toContain("pill--brand");
    expect(screen.getByRole("link", { name: "B" }).className).toContain("pill--plain");
  });
});

describe("Footer policies", () => {
  it("links every policy page under the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby");
    render(<Footer />);
    for (const [name, path] of [
      ["Terms", "terms"],
      ["Privacy", "privacy"],
      ["No refunds", "refunds"],
      ["Delivery", "delivery"],
      ["Contact", "contact"],
    ]) {
      expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(`/blobby/${path}/`);
    }
  });
});

describe("Footer", () => {
  it("shows the email as a mailto link", () => {
    render(<Footer />);
    const mail = screen.getByRole("link", { name: site.email });
    expect(mail.getAttribute("href")).toBe(`mailto:${site.email}`);
  });

  it("links Sponsors under the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby");
    render(<Footer />);
    const link = screen.getByRole("link", { name: "Sponsors" });
    expect(link.getAttribute("href")).toBe("/blobby/sponsors/");
  });
});

describe("TextLink", () => {
  it("leaves mailto links in the same tab", () => {
    render(<TextLink href="mailto:a@b.test">mail</TextLink>);
    expect(screen.getByRole("link").getAttribute("target")).toBeNull();
  });
});

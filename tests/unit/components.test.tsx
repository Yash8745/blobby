// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Footer from "../../src/components/Footer";
import Header from "../../src/components/Header";
import Hero from "../../src/components/Hero";
import TextLink from "../../src/components/TextLink";
import { getSite } from "../../src/lib/content";

const site = getSite();

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("Hero", () => {
  it("has one accented phrase in the h1", () => {
    render(<Hero toy={null} />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe("AI news, in 30 seconds.");
    expect(h1.querySelectorAll(".accent")).toHaveLength(1);
    expect(h1.querySelector(".accent")?.textContent).toBe("30 seconds.");
  });

  it("opens the Instagram profile safely in a new tab", () => {
    render(<Hero toy={null} />);
    const pill = screen.getByRole("link", { name: "Follow on Instagram" });
    expect(pill.getAttribute("href")).toBe(site.instagramUrl);
    expect(pill.getAttribute("target")).toBe("_blank");
    expect(pill.getAttribute("rel")).toBe("noopener");
  });

  it("links to the reels in the same tab and renders the toy", () => {
    render(<Hero toy={<p>toy here</p>} />);
    const link = screen.getByRole("link", { name: "Watch the reels" });
    expect(link.getAttribute("href")).toBe("#reels");
    expect(link.getAttribute("target")).toBeNull();
    expect(screen.getByText("toy here")).toBeTruthy();
  });
});

describe("Header", () => {
  it("links the wordmark under the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/sandbox-pages");
    render(<Header />);
    const wordmark = screen.getByRole("link", { name: "Blobby" });
    expect(wordmark.getAttribute("href")).toBe("/sandbox-pages/");
  });

  it("shows the wordmark and the handle link", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Blobby" })).toBeTruthy();
    const handle = screen.getByRole("link", { name: site.handle });
    expect(handle.getAttribute("href")).toBe(site.instagramUrl);
  });
});

describe("Footer", () => {
  it("shows the email as a mailto link", () => {
    render(<Footer />);
    const mail = screen.getByRole("link", { name: site.email });
    expect(mail.getAttribute("href")).toBe(`mailto:${site.email}`);
  });

  it("links Sponsors under the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/sandbox-pages");
    render(<Footer />);
    const link = screen.getByRole("link", { name: "Sponsors" });
    expect(link.getAttribute("href")).toBe("/sandbox-pages/sponsors/");
  });
});

describe("TextLink", () => {
  it("leaves mailto links in the same tab", () => {
    render(<TextLink href="mailto:a@b.test">mail</TextLink>);
    expect(screen.getByRole("link").getAttribute("target")).toBeNull();
  });
});

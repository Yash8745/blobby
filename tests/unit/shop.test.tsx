// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Price from "../../src/components/Price";
import ProductCard from "../../src/components/ProductCard";
import ProductView from "../../src/components/ProductView";
import TierCard from "../../src/components/TierCard";
import type { Product, Tier } from "../../src/lib/catalog";

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby"));
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const tier = (over: Partial<Tier>): Tier => ({ name: "Pro", status: "soon", includes: ["A thing"], ...over });
const product = (tiers: Tier[]): Product => ({
  slug: "reel-kit",
  name: "Reel kit",
  summary: "Make reels.",
  tiers,
  notices: ["Built on Animatic by Udit Rawat (MIT)."],
});

describe("TierCard", () => {
  it("free tier links to the file", () => {
    render(<TierCard product={product([])} tier={tier({ name: "Free", status: "free", freeUrl: "/free/reel-kit.zip" })} />);
    const link = screen.getByRole("link", { name: "Get free" });
    expect(link.getAttribute("href")).toBe("/blobby/free/reel-kit.zip");
  });

  it("live tier links to checkout with the price on a buy button", () => {
    render(
      <TierCard
        product={product([])}
        tier={tier({ status: "live", priceInr: 799, priceUsdHint: 9, buyUrl: "https://rzp.io/l/x" })}
      />,
    );
    const buy = screen.getByRole("link", { name: "Buy Reel kit Pro for ₹799" });
    expect(buy.getAttribute("href")).toBe("https://rzp.io/l/x");
    expect(buy.className).toContain("pill--buy");
    expect(buy.textContent).toBe("Buy ₹799");
  });

  it("soon tier opens Notify me in place, with an email form, and no buy link", () => {
    const { container } = render(<TierCard product={product([])} tier={tier({ priceInr: 799 })} />);
    const details = container.querySelector("details.notify");
    expect(details?.querySelector("summary")?.textContent).toBe("Notify me");
    expect(container.querySelector('a[href="#newsletter"]')).toBeNull();
    const form = details?.querySelector("form");
    expect(form?.getAttribute("action")).toBe("https://app.kit.com/forms/10348958/subscriptions");
    expect(form?.getAttribute("method")).toBe("post");
    const input = screen.getByLabelText("Email me when Pro opens") as HTMLInputElement;
    expect(input.name).toBe("email_address");
    expect(input.type).toBe("email");
    expect(screen.queryByRole("link", { name: /Buy/ })).toBeNull();
  });

  it("Notify me points to Instagram when the newsletter is closed", () => {
    const site = {
      instagramUrl: "https://www.instagram.com/blobby.ai/",
      handle: "@blobby.ai",
      email: "a@b.c",
      kitFormUrl: "",
      newsletterOpen: false,
    };
    const { container } = render(<TierCard product={product([])} tier={tier({})} site={site} />);
    expect(container.querySelector("details.notify form")).toBeNull();
    expect(screen.getByRole("link", { name: "Follow @blobby.ai" }).getAttribute("href")).toBe(site.instagramUrl);
  });

  it("soon tier with no price shows no price", () => {
    const { container } = render(<TierCard product={product([])} tier={tier({ name: "Max" })} />);
    expect(container.textContent).not.toMatch(/₹|\$/);
  });

  it("lists what the tier includes", () => {
    render(<TierCard product={product([])} tier={tier({ includes: ["One", "Two"] })} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["One", "Two"]);
  });
});

describe("Price", () => {
  it("shows rupees with a dollar hint", () => {
    const { container } = render(<Price tier={tier({ priceInr: 799, priceUsdHint: 9 })} />);
    expect(container.textContent).toBe("₹799about $9");
  });

  it("states the winter sale with its real end date and the price after", () => {
    const { container } = render(
      <Price tier={tier({ priceInr: 799, regularPriceInr: 1299, launchEndsOn: "2027-01-15" })} />,
    );
    expect(container.textContent).toBe("₹799Winter sale until 15 Jan 2027, then ₹1,299");
  });
});

describe("ProductCard availability", () => {
  it("says Free when every tier is free, without promising paid ones", () => {
    const { container } = render(
      <ProductCard product={product([tier({ name: "Free", status: "free", freeUrl: "/free/x.zip" })])} />,
    );
    expect(container.querySelector(".cart-status")?.textContent).toBe("Free");
  });
});

describe("ProductView", () => {
  it("shows every tier and every notice", () => {
    render(<ProductView product={product([tier({ name: "Free" }), tier({ name: "Pro" })])} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Reel kit");
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(
      expect.arrayContaining(["Free", "Pro"]),
    );
    expect(screen.getByText("Built on Animatic by Udit Rawat (MIT).")).toBeTruthy();
  });
});

describe("ProductCard", () => {
  it("links to the product page and says when nothing can be bought yet", () => {
    render(<ProductCard product={product([tier({ priceInr: 799 })])} />);
    expect(screen.getByRole("link", { name: /Reel kit/ }).getAttribute("href")).toBe("/blobby/shop/reel-kit/");
    expect(screen.getByText("In the works")).toBeTruthy();
  });

  it("shows the lowest live price when a tier is on sale", () => {
    render(
      <ProductCard
        product={product([
          tier({ name: "Free", status: "free", freeUrl: "/free/x.zip" }),
          tier({ status: "live", priceInr: 799, buyUrl: "https://rzp.io/l/x" }),
        ])}
      />,
    );
    expect(screen.getByText("Free, or from ₹799")).toBeTruthy();
  });

  it("holds up to three tier sheets that fan out on hover, hidden from screen readers", () => {
    const { container } = render(
      <ProductCard
        product={product([
          tier({ name: "Free", includes: ["The core script"] }),
          tier({ name: "Pro", includes: ["Everything in Free", "Extra templates"] }),
          tier({ name: "Ultra", includes: ["A CLI"] }),
          tier({ name: "Max", includes: ["A local app"] }),
        ])}
      />,
    );
    const sheets = [...container.querySelectorAll(".folder-sheet")];
    expect(sheets.map((s) => s.textContent)).toEqual(["FreeThe core script", "ProExtra templates", "UltraA CLI"]);
    expect(container.querySelector(".folder-sheets")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".folder-face .cart-label")).not.toBeNull();
  });

  it("says free when only the free tier is out", () => {
    render(<ProductCard product={product([tier({ name: "Free", status: "free", freeUrl: "/free/x.zip" }), tier({})])} />);
    expect(screen.getByText("Free now, paid tiers in the works")).toBeTruthy();
  });
});

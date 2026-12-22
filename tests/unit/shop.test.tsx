// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OldProduct from "../../app/shop/[product]/page";
import Welcome from "../../app/resource/welcome/page";
import CompareTable from "../../src/components/CompareTable";
import GetFree from "../../src/components/GetFree";
import PackCard from "../../src/components/PackCard";
import PackView from "../../src/components/PackView";
import Price from "../../src/components/Price";
import { getProduct, type Tier } from "../../src/lib/catalog";
import { getSite } from "../../src/lib/content";

const FORM = "https://kit.test/subscriptions";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/blobby");
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const reply = (body: object, status = 200) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

function openPopup(byEmail = true) {
  render(<GetFree name="Reel kit" file="/free/x.zip" formUrl={FORM} byEmail={byEmail} fullHref="/resource/reel-kit/#full" />);
  fireEvent.click(screen.getByRole("link", { name: "Get it free: Reel kit" }));
  return screen.getByRole("dialog");
}

function send(dialog: HTMLElement, button = "Send it to my email") {
  fireEvent.change(within(dialog).getByLabelText("Your email"), { target: { value: "a@b.test" } });
  fireEvent.submit(within(dialog).getByRole("button", { name: button }).closest("form")!);
}

describe("GetFree", () => {
  it("is a plain download link when there is no email service", () => {
    render(<GetFree name="Reel kit" file="/free/x.zip" formUrl="" byEmail={false} />);
    const link = screen.getByRole("link", { name: "Get it free: Reel kit" });
    expect(link.getAttribute("href")).toBe("/blobby/free/x.zip");
    fireEvent.click(link);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("asks for an email, says what it signs you up for, and lets you skip it", () => {
    const dialog = openPopup();
    expect(within(dialog).getByRole("heading").textContent).toBe("Get the Reel kit, free");
    const input = within(dialog).getByLabelText("Your email");
    expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toMatch(/weekly AI email.*Unsubscribe/);
    const here = within(dialog).getByRole("link", { name: "Just get it here" });
    expect(here.getAttribute("href")).toBe("/blobby/free/x.zip");
    expect(dialog.textContent).not.toContain("₹");
  });

  it("sends the address to the form, says where the files went, then offers the full package", async () => {
    reply({ status: "success" });
    const dialog = openPopup();
    send(dialog);
    expect(await within(dialog).findByRole("heading", { name: "Check your inbox" })).toBeTruthy();
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe(FORM);
    expect((init!.body as FormData).get("email_address")).toBe("a@b.test");
    expect(within(dialog).getByRole("link", { name: "See the full package" }).getAttribute("href")).toBe(
      "/blobby/resource/reel-kit/#full",
    );
    expect(within(dialog).getByRole("link", { name: "Just get it here" })).toBeTruthy();
  });

  it("never claims an email with the files while Kit's email does not carry them", async () => {
    reply({ status: "success" });
    const dialog = openPopup(false);
    expect(within(dialog).queryByRole("button", { name: "Send it to my email" })).toBeNull();
    send(dialog, "Sign up and download");
    expect(await within(dialog).findByRole("heading", { name: "Your download has started" })).toBeTruthy();
    expect(dialog.textContent).not.toContain("We sent");
  });

  it.each([
    [{ status: "failed", errors: { messages: ["Email address is invalid"] } }, 200, "Email address is invalid"],
    [{}, 500, "The email service answered 500."],
  ])("shows the service's own reason and keeps the download (%o)", async (body, status, message) => {
    reply(body, status);
    const dialog = openPopup();
    send(dialog);
    expect((await within(dialog).findByRole("alert")).textContent).toContain(message);
    expect(within(dialog).getByRole("link", { name: "Just get it here" })).toBeTruthy();
  });

  it("links to the service's own check when it asks for one", async () => {
    reply({ status: "quarantined", url: "https://kit.test/guard" });
    const dialog = openPopup();
    send(dialog);
    const alert = await within(dialog).findByRole("alert");
    expect(within(alert).getByRole("link").getAttribute("href")).toBe("https://kit.test/guard");
  });
});

describe("PackCard", () => {
  it("shows a picture, links to the pack's page, and names no price", () => {
    const { container } = render(<PackCard product={getProduct("reel-kit")!} site={getSite()} />);
    expect(container.querySelector(".cart")?.getAttribute("href")).toBe("/blobby/resource/reel-kit/");
    expect(container.querySelector(".cart-cover")?.getAttribute("src")).toBe("/blobby/packs/reel-kit.jpg");
    expect(screen.getByRole("link", { name: "Get it free: Reel kit" })).toBeTruthy();
    expect(container.textContent).not.toContain("₹");
    expect(container.querySelector(".folder-sheets")?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("PackView", () => {
  it("puts the free files first, then the full package, then the comparison", () => {
    const { container } = render(<PackView product={getProduct("reel-kit")!} />);
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "In the free Reel kit",
      "The must-have: the full package",
      "What you get in each",
      "Before you buy",
    ]);
    const buy = screen.getByRole("link", { name: "Buy the full package for ₹599: Reel kit" });
    expect(buy.className).toContain("pill--buy");
    expect(buy.getAttribute("href")).toMatch(/buy\?item=reel-kit:pro$/);
    expect(container.querySelectorAll(".sample")).toHaveLength(3);
    expect(container.textContent).not.toMatch(/Ultra|Max/);
  });

  it("sells nothing on a pack that is only free, and takes an email for one that is not out", () => {
    const { container, unmount } = render(<PackView product={getProduct("linkedin-pack")!} />);
    expect(container.querySelector(".pill--buy")).toBeNull();
    expect(screen.queryByRole("table")).toBeNull();
    unmount();
    const { container: job } = render(<PackView product={getProduct("job-search-pack")!} />);
    expect(job.querySelector("form")?.getAttribute("action")).toBe("https://app.kit.com/forms/10348958/subscriptions");
    expect(screen.getByLabelText("Email me when the Job-search pack is out")).toBeTruthy();
    expect(job.querySelector(".pill--free")).toBeNull();
  });
});

describe("CompareTable", () => {
  it("says yes and no in words for screen readers", () => {
    render(<CompareTable rows={[["Checks", false, true], ["Styles", "1", "4"]]} />);
    const cells = (name: string) =>
      within(screen.getByRole("row", { name: new RegExp(name) })).getAllByRole("cell").map((c) => c.textContent);
    expect(cells("Checks")).toEqual(["No", "Yes"]);
    expect(cells("Styles")).toEqual(["1", "4"]);
  });
});

describe("Price", () => {
  const tier = (over: Partial<Tier>): Tier => ({ name: "Full package", status: "live", includes: [], ...over });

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

describe("other addresses", () => {
  it("sends an old shop address to the pack's page", async () => {
    render(await OldProduct({ params: Promise.resolve({ product: "reel-kit" }) }));
    expect(document.querySelector('meta[http-equiv="refresh"]')?.getAttribute("content")).toBe("0;url=/blobby/resource/reel-kit/");
    expect(screen.getByRole("link").getAttribute("href")).toBe("/blobby/resource/reel-kit/");
  });

  it("the page behind the sign-up email has every free file", () => {
    render(<Welcome />);
    const files = screen.getAllByRole("link", { name: /^Download the/ }).map((a) => a.getAttribute("href"));
    expect(files).toEqual([
      "/blobby/free/reel-kit-free.zip",
      "/blobby/free/video-skill-pack-free.zip",
      "/blobby/free/linkedin-pack-free.zip",
    ]);
  });
});

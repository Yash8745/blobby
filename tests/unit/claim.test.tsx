// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ClaimForm from "../../src/components/ClaimForm";
import { claim, isPaymentId } from "../../src/lib/claim";

const WORKER = "https://delivery.example.workers.dev";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("isPaymentId", () => {
  it("accepts a Razorpay payment id", () => {
    expect(isPaymentId("pay_29QQoUBi66xm2f")).toBe(true);
  });

  it.each(["", "pay_123", "<script>", "pay_29QQoUBi66xm2f ", "order_29QQoUBi66xm2f"])("rejects %j", (s) => {
    expect(isPaymentId(s)).toBe(false);
  });
});

describe("claim", () => {
  it("posts the id and returns the links", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ links: [{ name: "reel-kit-pro.zip", url: "https://d/x" }] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const result = await claim(WORKER, "pay_29QQoUBi66xm2f");
    expect(fetchMock).toHaveBeenCalledWith(`${WORKER}/claim`, expect.objectContaining({ method: "POST" }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ paymentId: "pay_29QQoUBi66xm2f" });
    expect(result).toEqual({ ok: true, links: [{ name: "reel-kit-pro.zip", url: "https://d/x" }] });
  });

  it("returns the Worker's own message on failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "This payment is not complete yet" }), { status: 409 })),
    );
    expect(await claim(WORKER, "pay_29QQoUBi66xm2f")).toEqual({ ok: false, message: "This payment is not complete yet" });
  });

  it("says the network failed when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    expect(await claim(WORKER, "pay_29QQoUBi66xm2f")).toEqual({
      ok: false,
      message: "Could not reach the download server: Failed to fetch. Try again in a minute.",
    });
  });
});

describe("ClaimForm", () => {
  const field = () => screen.getByLabelText<HTMLInputElement>("Payment ID");
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Get my files" }));

  it("says checkout is not open when there is no Worker", () => {
    render(<ClaimForm workerUrl="" />);
    expect(screen.getByText("Checkout opens soon.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Get my files" })).toBeNull();
  });

  it("refuses a malformed id without calling the Worker", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ClaimForm workerUrl={WORKER} />);
    fireEvent.change(field(), { target: { value: "pay_123" } });
    submit();
    expect(screen.getByRole("alert").textContent).toBe("Paste the payment ID from your Razorpay receipt. It starts with pay_.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("prefills the id from the redirect", () => {
    window.history.replaceState(null, "", "/claim/?razorpay_payment_id=pay_29QQoUBi66xm2f");
    render(<ClaimForm workerUrl={WORKER} />);
    expect(field().value).toBe("pay_29QQoUBi66xm2f");
  });

  it("shows the Worker's error verbatim", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "Download limit reached" }), { status: 410 })),
    );
    render(<ClaimForm workerUrl={WORKER} />);
    fireEvent.change(field(), { target: { value: "pay_29QQoUBi66xm2f" } });
    submit();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Download limit reached"));
  });

  it("lists each download link on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ links: [{ name: "reel-kit-pro.zip", url: "https://d/x" }] }), { status: 200 }),
      ),
    );
    render(<ClaimForm workerUrl={WORKER} />);
    fireEvent.change(field(), { target: { value: "pay_29QQoUBi66xm2f" } });
    submit();
    const link = await screen.findByRole("link", { name: "Download reel-kit-pro.zip" });
    expect(link.getAttribute("href")).toBe("https://d/x");
  });
});

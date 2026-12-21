"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { claim, isPaymentId, type ClaimLink } from "../lib/claim";

type State =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "error"; message: string }
  | { kind: "done"; links: ClaimLink[] };

export default function ClaimForm({ workerUrl }: { workerUrl: string }) {
  const field = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ kind: "idle" });

  // Razorpay can append the payment id when it redirects here.
  useEffect(() => {
    const fromRedirect = new URLSearchParams(window.location.search).get("razorpay_payment_id");
    if (fromRedirect && field.current) field.current.value = fromRedirect;
  }, []);

  if (!workerUrl) {
    return <p className="claim-closed">Checkout opens soon.</p>;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const paymentId = (field.current?.value ?? "").trim();
    if (!isPaymentId(paymentId)) {
      setState({ kind: "error", message: "Paste the payment ID from your Razorpay receipt. It starts with pay_." });
      return;
    }
    setState({ kind: "busy" });
    const result = await claim(workerUrl, paymentId);
    setState(result.ok ? { kind: "done", links: result.links } : { kind: "error", message: result.message });
  }

  return (
    <form className="claim" onSubmit={onSubmit} noValidate>
      <label htmlFor="payment-id">Payment ID</label>
      <div className="claim-row">
        <input
          id="payment-id"
          name="paymentId"
          ref={field}
          placeholder="pay_..."
          autoComplete="off"
          spellCheck={false}
          aria-describedby={state.kind === "error" ? "claim-error" : undefined}
        />
        <button className="pill pill--buy" type="submit" disabled={state.kind === "busy"}>
          Get my files
        </button>
      </div>
      {state.kind === "busy" && <p role="status">Checking the payment…</p>}
      {state.kind === "error" && (
        <p id="claim-error" role="alert" className="claim-error">
          {state.message}
        </p>
      )}
      {state.kind === "done" && (
        <ul className="claim-links">
          {state.links.map((link) => (
            <li key={link.url}>
              <a className="pill pill--brand" href={link.url}>
                Download {link.name}
              </a>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

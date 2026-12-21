export type ClaimLink = { name: string; url: string };
export type ClaimResult = { ok: true; links: ClaimLink[] } | { ok: false; message: string };

const PAYMENT_ID = /^pay_[A-Za-z0-9]{14}$/;

export function isPaymentId(s: string): boolean {
  return PAYMENT_ID.test(s);
}

/** Asks the delivery Worker for download links. Errors carry the Worker's own message. */
export async function claim(workerUrl: string, paymentId: string): Promise<ClaimResult> {
  let response: Response;
  try {
    response = await fetch(`${workerUrl}/claim`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ paymentId }),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { ok: false, message: `Could not reach the download server: ${reason}. Try again in a minute.` };
  }
  const body = (await response.json().catch(() => ({}))) as { links?: ClaimLink[]; message?: string };
  if (response.ok && Array.isArray(body.links)) return { ok: true, links: body.links };
  return { ok: false, message: body.message ?? `The download server answered ${response.status}.` };
}

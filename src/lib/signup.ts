export type SignUp = { ok: true } | { ok: false; message: string; checkUrl?: string };

type Reply = { status?: string; url?: string; errors?: { messages?: string[] } };

/** Adds an address to the Kit form. One try: the visitor can press the button again. */
export async function signUp(formUrl: string, email: string): Promise<SignUp> {
  const body = new FormData();
  body.set("email_address", email);
  let reply: Reply;
  try {
    const response = await fetch(formUrl, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return { ok: false, message: `The email service answered ${response.status}.` };
    reply = (await response.json()) as Reply;
  } catch (error) {
    return { ok: false, message: `Could not reach the email service (${(error as Error).message}).` };
  }
  if (reply.status === "success") return { ok: true };
  if (reply.status === "quarantined" && reply.url?.startsWith("https://")) {
    return { ok: false, message: "The email service wants to check that you are a person.", checkUrl: reply.url };
  }
  return { ok: false, message: reply.errors?.messages?.join(". ") || "The email service did not accept that address." };
}

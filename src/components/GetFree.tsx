"use client";

import { useId, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { withBase } from "../lib/base";
import { signUp } from "../lib/signup";

type Props = {
  name: string;
  /** The free zip, from the site root. */
  file: string;
  /** Kit's form address; empty while the newsletter is closed. */
  formUrl: string;
  /** True once Kit's email carries the link to the files. */
  byEmail: boolean;
  /** Where the full package is, when there is one. */
  fullHref?: string;
};

type State = "ask" | "sending" | "emailed" | "downloaded";

/* A plain download link that opens a pop-up first: files by email, or right here. */
export default function GetFree({ name, file, formUrl, byEmail, fullHref }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const download = useRef<HTMLAnchorElement>(null);
  const [state, setState] = useState<State>("ask");
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState<{ message: string; checkUrl?: string } | null>(null);
  const id = useId();
  const href = withBase(file);

  function open(event: MouseEvent) {
    // No email service or an old browser: the link simply downloads the file.
    if (!formUrl || !dialog.current?.showModal) return;
    event.preventDefault();
    setState("ask");
    setProblem(null);
    dialog.current.showModal();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    setProblem(null);
    const result = await signUp(formUrl, email.trim());
    if (!result.ok) {
      setProblem(result);
      setState("ask");
      return;
    }
    if (byEmail) setState("emailed");
    else download.current?.click();
  }

  const done = state === "emailed" || state === "downloaded";
  return (
    <>
      <a className="pill pill--free" href={href} download aria-haspopup="dialog" aria-label={`Get it free: ${name}`} onClick={open}>
        Get it free
      </a>
      <dialog
        ref={dialog}
        className="popup"
        aria-labelledby={`${id}-title`}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="popup-body">
          <button type="button" className="popup-close" aria-label="Close" onClick={() => dialog.current?.close()}>
            <svg width="16" height="16" viewBox="-0.5 -0.5 8 8" shapeRendering="crispEdges" aria-hidden="true">
              <path fill="currentColor" stroke="currentColor" strokeWidth="0.7" d="M0 0h1v1h1v1h1v1h1V2h1V1h1V0h1v1H6v1H5v1H4v1h1v1h1v1h1v1H6V6H5V5H4V4H3v1H2v1H1v1H0V6h1V5h1V4h1V3H2V2H1V1H0z" />
            </svg>
          </button>
          <h2 id={`${id}-title`}>
            {state === "emailed" ? "Check your inbox" : state === "downloaded" ? "Your download has started" : `Get the ${name}, free`}
          </h2>

          {!done && (
            <form onSubmit={submit}>
              <label htmlFor={`${id}-email`}>Your email</label>
              <input
                id={`${id}-email`}
                name="email_address"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-describedby={`${id}-note`}
              />
              <p id={`${id}-note`} className="popup-note">
                This signs you up for our weekly AI email and news about packs. Unsubscribe any time.
              </p>
              {problem && (
                <p role="alert" className="claim-error">
                  {problem.message}{" "}
                  {problem.checkUrl ? (
                    <a href={problem.checkUrl} target="_blank" rel="noopener">
                      Finish signing up
                    </a>
                  ) : (
                    "Try again, or just get it here."
                  )}
                </p>
              )}
              <button className="pill pill--free" type="submit" disabled={state === "sending"}>
                {state === "sending" ? "Sending" : byEmail ? "Send it to my email" : "Sign up and download"}
              </button>
            </form>
          )}
          {state === "emailed" && (
            <p>
              We sent an email to {email.trim()}. Press the button in it to get your files. If it isn&apos;t there in a few
              minutes, look in spam.
            </p>
          )}
          {state === "downloaded" && <p>Unzip it and open README.md first.</p>}

          <a ref={download} className="popup-here" href={href} download onClick={() => setState("downloaded")}>
            {state === "downloaded" ? "Download it again" : "Just get it here"}
          </a>

          {done && fullHref && (
            <div className="popup-next">
              <p>Want the finished version? The full package does more of the work for you.</p>
              <a className="pill pill--buy" href={withBase(fullHref)} onClick={() => dialog.current?.close()}>
                See the full package
              </a>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

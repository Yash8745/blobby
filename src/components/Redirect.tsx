import { withBase } from "../lib/base";

/** An old address: the static host cannot redirect, so the page does it. React puts the meta tag in the head. */
export default function Redirect({ to }: { to: string }) {
  return (
    <main className="not-found">
      <meta httpEquiv="refresh" content={`0;url=${withBase(to)}`} />
      <a className="text-link" href={withBase(to)}>
        This page has moved. Go to the free resources
      </a>
    </main>
  );
}

import type { Format } from "../lib/content";

export default function FormatCard({ name, what, price }: Format) {
  return (
    <article className="format">
      <h3>{name}</h3>
      <p>{what}</p>
      <p className="mono format-price">{price}</p>
    </article>
  );
}

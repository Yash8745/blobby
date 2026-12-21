import type { Resource } from "../lib/catalog";
import { linkProps } from "../lib/link";

export default function ResourceList({ resources }: { resources: Resource[] }) {
  return (
    <ul className="resource-list" aria-label="Resources">
      {resources.map((r) => (
        <li key={r.url} className="resource">
          <a className="resource-title" {...linkProps(r.url)}>
            {r.title}
          </a>
          <p className="mono">{r.source}</p>
          <p>{r.why}</p>
        </li>
      ))}
    </ul>
  );
}

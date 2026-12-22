import type { CompareRow } from "../lib/catalog";

function Cell({ value }: { value: string | boolean }) {
  if (typeof value === "string") return <>{value}</>;
  return value ? (
    <>
      <svg width="22" height="18" viewBox="0 0 11 9" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="currentColor" d="M9 0h2v2h-1v1H9v1H8v1H7v1H6v1H5v1H4v1H3V8H2V7H1V6H0V4h2v1h1v1h1V5h1V4h1V3h1V2h1V1h1z" />
      </svg>
      <span className="sr-only">Yes</span>
    </>
  ) : (
    <span className="compare-no">No</span>
  );
}

export default function CompareTable({ rows }: { rows: CompareRow[] }) {
  return (
    <table className="compare">
      <thead>
        <tr>
          <td />
          <th scope="col">Free</th>
          <th scope="col">Full package</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, free, full]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>
              <Cell value={free} />
            </td>
            <td>
              <Cell value={full} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

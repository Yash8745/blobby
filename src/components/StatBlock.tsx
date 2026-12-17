const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** "2026-12-17" -> "17 Dec 2026" */
function readable(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

type Props = { label: string; value: string; asOf: string };

export default function StatBlock({ label, value, asOf }: Props) {
  return (
    <div className="stat">
      <p className="mono">{label}</p>
      <p className="stat-value">{value}</p>
      <p className="mono">as of {readable(asOf)}</p>
    </div>
  );
}

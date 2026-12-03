import { fmt } from "@/analytics/Analytics";
export function ComparisonMetric({
  label,
  names,
  values,
}: {
  label: string;
  names: string[];
  values: (number | null | undefined)[];
}) {
  const max = Math.max(1, ...values.map((v) => v ?? 0));
  return (
    <div className="compare-row">
      <strong>{label}</strong>
      {values.map((n, j) => (
        <div key={names[j]}>
          <small>{names[j]}</small> {fmt(n)}
          {n != null && (
            <span className="comparison-track" aria-hidden="true">
              <span style={{ width: (100 * n) / max + "%" }} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

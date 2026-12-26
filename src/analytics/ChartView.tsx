import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
} from "recharts";
export type Point = { label: string; value: number };
export function Chart({
  title,
  legend,
  points,
  line = false,
  percent = false,
  emptyMessage,
}: {
  title: string;
  legend: string;
  points: Point[] | null;
  line?: boolean;
  percent?: boolean;
  emptyMessage?: string;
}) {
  const Frame = line ? LineChart : BarChart;
  return (
    <section className="panel chartpanel">
      <h2>{title}</h2>
      <p className="caption">{legend}</p>
      {points?.length ? (
        <ResponsiveContainer width="100%" height={165} minWidth={0}>
          <Frame
            data={points}
            accessibilityLayer
            margin={{ top: 12, left: 0, right: 12, bottom: 4 }}
          >
            <CartesianGrid vertical={false} stroke="var(--edge)" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "var(--muted)" }}
              minTickGap={26}
            />
            <YAxis
              allowDecimals={false}
              domain={percent ? [0, 100] : undefined}
              width={40}
              tick={{ fontSize: 10, fill: "var(--muted)" }}
            />
            <Tooltip
              formatter={
                percent
                  ? (value) => {
                      const share = Number(value);
                      return [
                        share > 0 && share < 0.01
                          ? "<0.01%"
                          : share.toLocaleString("en-US", {
                              maximumFractionDigits: 2,
                            }) + "%",
                        "Share of bytes",
                      ];
                    }
                  : undefined
              }
              contentStyle={{
                background: "var(--surface)",
                borderColor: "var(--edge)",
                color: "var(--text)",
              }}
              cursor={{ fill: "var(--low)" }}
            />
            {line ? (
              <Line
                dataKey="value"
                name={title}
                stroke="var(--accent)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            ) : (
              <Bar
                dataKey="value"
                name={title}
                fill="var(--accent)"
                radius={[3, 3, 0, 0]}
                isAnimationActive={false}
              />
            )}
          </Frame>
        </ResponsiveContainer>
      ) : (
        <p className="chart-empty">
          {emptyMessage ??
            (points
              ? "No observations in this period."
              : "Verified data unavailable.")}
        </p>
      )}
    </section>
  );
}

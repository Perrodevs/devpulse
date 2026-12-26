import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Code2 } from "lucide-react";
import type { Dataset } from "@/domain/model";
import { colors } from "@/lib/metrics";
function color(name: string) {
  return Object.hasOwn(colors, name)
    ? colors[name]
    : "hsl(" +
        Array.from(name).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 0) +
        " 56% 65%)";
}
export function Languages({ data }: { data: Dataset["languages"] }) {
  return (
    <section className="panel chartpanel">
      <h2>
        <Code2 />
        Language footprint
      </h2>
      <p className="caption">Share of code by language</p>
      <div className="langcontent">
        <div className="donut">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart>
              <Pie
                data={data}
                dataKey="share"
                nameKey="name"
                innerRadius="70%"
                outerRadius="97%"
                startAngle={90}
                endAngle={-270}
                paddingAngle={2}
                stroke="none"
                isAnimationActive={false}
              >
                {data.map((l) => (
                  <Cell key={l.name} fill={color(l.name)} />
                ))}
              </Pie>
              <Tooltip
                itemStyle={{ color: "var(--text)" }}
                formatter={(v) => String(v) + "%"}
                contentStyle={{
                  color: "var(--text)",
                  background: "var(--surface)",
                  borderColor: "var(--edge)",
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="donutlabel">
            <strong>{data.length}</strong>
            <small>LANGS</small>
          </div>
        </div>
        <ul>
          {data.map((l) => (
            <li key={l.name}>
              <span>
                <i style={{ background: color(l.name) }} />
                {l.name}
              </span>
              <b>{l.share.toFixed(1)}%</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Code2 } from "lucide-react";
import type { Dataset } from "@/domain/model";
import { colors } from "@/lib/metrics";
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
                  <Cell key={l.name} fill={colors[l.name]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => String(v) + "%"}
                contentStyle={{ color: "#171717", fontSize: 12 }}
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
                <i style={{ background: colors[l.name] }} />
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

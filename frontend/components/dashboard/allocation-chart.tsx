"use client"
import { PieChart, Pie, Cell, Tooltip } from "recharts"

const COLORS = ["#8b5cf6", "#38bdf8", "#f59e0b", "#fb7185", "#34d399", "#a78bfa", "#22d3ee", "#f472b6"]

export default function AllocationChart({ data, title }: { data: Record<string, number>; title: string }) {
  const entries = Object.entries(data).map(([name, value]) => ({ name, value: Math.round(value) }))
  const total = entries.reduce((s, e) => s + e.value, 0)

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5 backdrop-blur">
      <p className="text-sm font-semibold mb-4">{title}</p>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">No data</p>
      ) : (
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <PieChart width={160} height={160}>
              <Pie data={entries} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} stroke="none">
                {entries.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip
                formatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
                contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--popover-foreground)" }}
              />
            </PieChart>
          </div>
          <ul className="flex-1 space-y-2 max-h-[160px] overflow-y-auto">
            {entries.map((e, i) => (
              <li key={e.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-muted-foreground truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="truncate">{e.name.toUpperCase()}</span>
                </span>
                <span className="text-muted-foreground shrink-0 ml-2">{total ? Math.round((e.value / total) * 100) : 0}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

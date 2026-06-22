"use client"
import { TrendingUp, Landmark, PieChart } from "lucide-react"
import { Holding } from "@/lib/types"
import { inr, pct, gainPct } from "@/lib/format"

const CLASSES = [
  { key: "stock", label: "Stocks", icon: Landmark, tint: "text-violet-400", ring: "from-violet-500/15" },
  { key: "mf", label: "Mutual Funds", icon: PieChart, tint: "text-sky-400", ring: "from-sky-500/15" },
  { key: "etf", label: "ETFs", icon: TrendingUp, tint: "text-amber-400", ring: "from-amber-500/15" },
] as const

export default function AssetClassCards({ holdings }: { holdings: Holding[] }) {
  const cards = CLASSES.map((c) => {
    const items = holdings.filter((h) => h.assets.asset_type === c.key)
    const value = items.reduce((s, h) => s + (h.current_value ?? 0), 0)
    const invested = items.reduce((s, h) => s + h.avg_cost * h.quantity, 0)
    const gain = items.reduce((s, h) => s + (h.gain_loss ?? 0), 0)
    return { ...c, count: items.length, value, gain, ret: gainPct(gain, invested) }
  }).filter((c) => c.count > 0)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((c) => {
        const up = c.gain >= 0
        return (
          <div key={c.key} className={`relative overflow-hidden rounded-2xl border border-border bg-card/60 backdrop-blur p-5 bg-gradient-to-br ${c.ring} to-transparent`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <c.icon className={`w-4 h-4 ${c.tint}`} />
                <span className="text-sm font-medium">{c.label}</span>
              </div>
              <span className="text-xs text-muted-foreground">{c.count}</span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight">{inr(c.value)}</p>
            <p className={`text-sm mt-1 ${up ? "text-emerald-400" : "text-rose-400"}`}>
              {up ? "+" : ""}{inr(c.gain)} · {pct(c.ret)}
            </p>
          </div>
        )
      })}
    </div>
  )
}

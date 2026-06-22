"use client"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"
import { Holding } from "@/lib/types"
import { pct, gainPct } from "@/lib/format"

// Prefer today's live move; fall back to overall return before the first price refresh.
function move(h: Holding): number {
  return h.day_change_pct ?? gainPct(h.gain_loss ?? 0, h.avg_cost * h.quantity)
}

const isLive = (h: Holding) => h.day_change_pct != null

function Row({ h }: { h: Holding }) {
  const r = move(h)
  const up = r >= 0
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <span className="truncate text-sm text-foreground">{h.assets.name}</span>
      <span className={`flex items-center gap-1 text-sm font-medium shrink-0 ${up ? "text-emerald-400" : "text-rose-400"}`}>
        {up ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
        {pct(r)}
      </span>
    </li>
  )
}

export default function Movers({ holdings }: { holdings: Holding[] }) {
  const live = holdings.some(isLive)
  const sorted = [...holdings].sort((a, b) => move(b) - move(a))
  const gainers = sorted.slice(0, 3)
  const losers = sorted.slice(-3).reverse()
  const label = live ? "Today" : "Overall"

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-border bg-card/60 backdrop-blur p-5">
        <p className="text-sm font-semibold mb-2 text-emerald-400">Top Gainers · {label}</p>
        <ul className="divide-y divide-border">{gainers.map((h) => <Row key={h.id} h={h} />)}</ul>
      </div>
      <div className="rounded-2xl border border-border bg-card/60 backdrop-blur p-5">
        <p className="text-sm font-semibold mb-2 text-rose-400">Top Losers · {label}</p>
        <ul className="divide-y divide-border">{losers.map((h) => <Row key={h.id} h={h} />)}</ul>
      </div>
    </div>
  )
}

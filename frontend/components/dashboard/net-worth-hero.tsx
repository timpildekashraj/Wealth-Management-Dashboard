"use client"
import { TrendingUp, TrendingDown } from "lucide-react"
import { Summary } from "@/lib/types"
import { inr, pct, gainPct } from "@/lib/format"
import { useCountUp } from "@/lib/use-count-up"

export default function NetWorthHero({ summary }: { summary: Summary }) {
  const up = summary.total_gain_loss >= 0
  const ret = gainPct(summary.total_gain_loss, summary.total_invested)
  const animated = useCountUp(summary.total_current_value)
  const barWidth = Math.min(Math.abs(ret) * 4, 100)

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-card/60 backdrop-blur p-7">
      <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Net Worth</span>
          <span className={`flex items-center gap-1 text-sm font-medium px-2.5 py-1 rounded-full ${up ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
            {up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {pct(ret)}
          </span>
        </div>

        <p className="mt-2 text-4xl sm:text-5xl font-semibold tracking-tight">{inr(animated)}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
          <Stat label="Invested" value={inr(summary.total_invested)} />
          <Stat label="Gain / Loss" value={`${up ? "+" : ""}${inr(summary.total_gain_loss)}`} tone={up ? "pos" : "neg"} />
          {summary.total_day_change_pct != null && (
            <Stat
              label="Today"
              value={`${summary.total_day_change >= 0 ? "+" : ""}${inr(summary.total_day_change)} (${pct(summary.total_day_change_pct)})`}
              tone={summary.total_day_change >= 0 ? "pos" : "neg"}
            />
          )}
          {summary.xirr != null && <Stat label="MF XIRR" value={`${summary.xirr.toFixed(2)}%`} tone="accent" />}
          <Stat label="Holdings" value={String(summary.holdings_count)} />
        </div>

        <div className="mt-5 h-2 rounded-full bg-muted overflow-hidden">
          <div className={`h-full rounded-full ${up ? "bg-gradient-to-r from-violet-500 to-emerald-400" : "bg-rose-500"}`} style={{ width: `${barWidth}%` }} />
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "pos" | "neg" | "accent" }) {
  const c = tone === "pos" ? "text-emerald-400" : tone === "neg" ? "text-rose-400" : tone === "accent" ? "text-violet-400" : "text-foreground"
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`font-semibold ${c}`}>{value}</p>
    </div>
  )
}

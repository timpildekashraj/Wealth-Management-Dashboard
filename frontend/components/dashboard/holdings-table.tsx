"use client"
import { useMemo, useState } from "react"
import { Search, ArrowUpDown } from "lucide-react"
import { Holding } from "@/lib/types"
import { inr, pct, gainPct } from "@/lib/format"
import HoldingDrawer from "./holding-drawer"

type Tab = "all" | "stock" | "mf"
type SortKey = "value" | "gain"

const typeColor: Record<string, string> = {
  stock: "bg-violet-500/15 text-violet-300",
  etf: "bg-amber-500/15 text-amber-300",
  mf: "bg-sky-500/15 text-sky-300",
}

const tabs: { key: Tab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "stock", label: "Stocks" },
  { key: "mf", label: "Mutual Funds" },
]

export default function HoldingsTable({ holdings }: { holdings: Holding[] }) {
  const [tab, setTab] = useState<Tab>("all")
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<SortKey>("value")
  const [selected, setSelected] = useState<Holding | null>(null)

  const rows = useMemo(() => {
    let r = holdings
    if (tab !== "all") r = r.filter((h) => h.assets.asset_type === tab)
    if (query) r = r.filter((h) => h.assets.name.toLowerCase().includes(query.toLowerCase()))
    return [...r].sort((a, b) =>
      sort === "value"
        ? (b.current_value ?? 0) - (a.current_value ?? 0)
        : gainPct(b.gain_loss ?? 0, b.avg_cost * b.quantity) - gainPct(a.gain_loss ?? 0, a.avg_cost * a.quantity)
    )
  }, [holdings, tab, query, sort])

  return (
    <div className="rounded-2xl border border-border bg-card/60 backdrop-blur overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-border">
        <div className="flex gap-1 p-1 rounded-lg bg-muted">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                tab === t.key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="pl-8 pr-3 py-1.5 w-44 rounded-lg bg-muted text-sm outline-none focus:ring-1 focus:ring-violet-500/50"
            />
          </div>
          <button
            onClick={() => setSort((s) => (s === "value" ? "gain" : "value"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowUpDown className="w-3.5 h-3.5" /> {sort === "value" ? "Value" : "Gain %"}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground border-b border-border">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-3 py-3 font-medium">Type</th>
              <th className="px-3 py-3 font-medium">Segment</th>
              <th className="px-3 py-3 font-medium text-right">Qty</th>
              <th className="px-3 py-3 font-medium text-right">Value</th>
              <th className="px-5 py-3 font-medium text-right">Gain / Loss</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((h) => {
              const r = gainPct(h.gain_loss ?? 0, h.avg_cost * h.quantity)
              const up = (h.gain_loss ?? 0) >= 0
              const segment = h.assets.asset_type === "mf" ? h.assets.sub_category ?? "Fund" : h.assets.exchange ?? "—"
              return (
                <tr
                  key={h.id}
                  onClick={() => setSelected(h)}
                  className="border-b border-border/60 last:border-0 hover:bg-accent/40 transition-colors cursor-pointer"
                >
                  <td className="px-5 py-3 font-medium max-w-[280px] truncate">{h.assets.name}</td>
                  <td className="px-3 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${typeColor[h.assets.asset_type] ?? "bg-muted text-muted-foreground"}`}>
                      {h.assets.asset_type.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{segment}</td>
                  <td className="px-3 py-3 text-right text-muted-foreground">{h.quantity}</td>
                  <td className="px-3 py-3 text-right">{inr(h.current_value)}</td>
                  <td className={`px-5 py-3 text-right font-medium ${up ? "text-emerald-400" : "text-rose-400"}`}>
                    {up ? "+" : ""}{inr(h.gain_loss)}
                    <span className="block text-xs font-normal opacity-70">{pct(r)}</span>
                  </td>
                </tr>
              )
            })}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">No holdings match.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <HoldingDrawer holding={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

"use client"
import { X } from "lucide-react"
import { Holding } from "@/lib/types"
import { inr, pct, gainPct } from "@/lib/format"

export default function HoldingDrawer({ holding, onClose }: { holding: Holding | null; onClose: () => void }) {
  const open = holding != null
  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      />
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-md z-50 bg-card border-l border-border shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {holding && (
          <div className="p-6 flex flex-col gap-5 h-full overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs px-2 py-0.5 rounded-md bg-accent text-muted-foreground">{holding.assets.asset_type.toUpperCase()}</span>
                <h2 className="text-lg font-semibold mt-2">{holding.assets.name}</h2>
                {holding.assets.amc && <p className="text-sm text-muted-foreground">{holding.assets.amc}</p>}
              </div>
              <button onClick={onClose} className="grid place-items-center w-8 h-8 rounded-lg hover:bg-accent text-muted-foreground"><X className="w-4 h-4" /></button>
            </div>

            <Detail rows={detailRows(holding)} />
          </div>
        )}
      </aside>
    </>
  )
}

function detailRows(h: Holding): [string, string, string?][] {
  const isMf = h.assets.asset_type === "mf"
  const ret = gainPct(h.gain_loss ?? 0, h.avg_cost * h.quantity)
  const up = (h.gain_loss ?? 0) >= 0
  return [
    [isMf ? "Units" : "Quantity", String(h.quantity)],
    [isMf ? "Avg NAV" : "Avg Cost", inr(h.avg_cost, 2)],
    [isMf ? "Current NAV" : "Current Price", inr(h.current_price, 2)],
    ["Invested", inr(h.avg_cost * h.quantity)],
    ["Current Value", inr(h.current_value)],
    ["Gain / Loss", `${up ? "+" : ""}${inr(h.gain_loss)} (${pct(ret)})`, up ? "pos" : "neg"],
    ...(isMf ? [["Category", `${h.assets.category ?? "—"} · ${h.assets.sub_category ?? "—"}`] as [string, string]] : [["Exchange", h.assets.exchange ?? "—"] as [string, string]]),
    ["Source", h.portfolios.source],
  ]
}

function Detail({ rows }: { rows: [string, string, string?][] }) {
  return (
    <dl className="divide-y divide-border rounded-xl border border-border overflow-hidden">
      {rows.map(([k, v, tone]) => (
        <div key={k} className="flex items-center justify-between px-4 py-3">
          <dt className="text-sm text-muted-foreground">{k}</dt>
          <dd className={`text-sm font-medium ${tone === "pos" ? "text-emerald-400" : tone === "neg" ? "text-rose-400" : "text-foreground"}`}>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

"use client"
import { FileText, ShieldAlert, Rocket, Newspaper, TrendingUp, TrendingDown } from "lucide-react"
import { Insight, Mover, Recommendation, RecAction } from "@/lib/types"
import { pct } from "@/lib/format"

const icons = [FileText, ShieldAlert, Rocket]
const tints = ["text-violet-400", "text-rose-400", "text-emerald-400"]

const actionStyle: Record<RecAction, string> = {
  buy: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  sell: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  hold: "bg-amber-500/15 text-amber-300 border-amber-500/30",
}

export default function InsightsPanel({
  insights,
  movers,
  recommendations,
}: {
  insights: Insight[]
  movers: Mover[]
  recommendations: Recommendation[]
}) {
  if (!insights.length && !movers.length && !recommendations.length)
    return <p className="text-sm text-muted-foreground">No insights yet. Import a portfolio first.</p>

  return (
    <div className="flex flex-col gap-8">
      {insights.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {insights.map((insight, i) => {
            const Icon = icons[i % icons.length]
            return (
              <div key={i} className="rounded-2xl border border-border bg-card/60 p-5 backdrop-blur">
                <div className="flex items-center gap-2 mb-3">
                  <Icon className={`w-4 h-4 ${tints[i % tints.length]}`} />
                  <h3 className="text-sm font-semibold">{insight.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{insight.description}</p>
              </div>
            )
          })}
        </div>
      )}

      {movers.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-violet-400" /> Why your holdings moved today
          </h2>
          <ul className="flex flex-col gap-2">
            {movers.map((m, i) => {
              const up = m.day_change_pct >= 0
              return (
                <li key={i} className="rounded-xl border border-border bg-card/60 p-4 backdrop-blur">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium truncate">{m.name}</span>
                    <span className={`flex items-center gap-1 text-sm font-medium shrink-0 ${up ? "text-emerald-400" : "text-rose-400"}`}>
                      {up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {pct(m.day_change_pct)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{m.reason}</p>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {recommendations.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold mb-3">Recommendations</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {recommendations.map((r, i) => (
              <div key={i} className="rounded-xl border border-border bg-card/60 p-4 backdrop-blur">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm font-medium truncate">{r.name}</span>
                  <span className={`text-xs font-semibold uppercase px-2 py-0.5 rounded-full border ${actionStyle[r.action]}`}>
                    {r.action}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{r.rationale}</p>
                {r.confidence != null && (
                  <p className="mt-2 text-xs text-muted-foreground">Confidence {Math.round(r.confidence * 100)}%</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="text-xs text-muted-foreground">
        AI-generated using live data and web search. Informational only — not financial advice.
      </p>
    </div>
  )
}

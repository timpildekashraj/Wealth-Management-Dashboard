"use client"
import { useEffect } from "react"
import { RefreshCw } from "lucide-react"
import { useStore } from "@/lib/store"
import Sidebar from "@/components/layout/sidebar"
import Topbar from "@/components/layout/topbar"
import NetWorthHero from "@/components/dashboard/net-worth-hero"
import AssetClassCards from "@/components/dashboard/asset-class-cards"
import Movers from "@/components/dashboard/movers"
import AllocationChart from "@/components/dashboard/allocation-chart"
import HoldingsTable from "@/components/dashboard/holdings-table"

export default function Dashboard() {
  const { holdings, summary, fetchHoldings, fetchSummary, loading, error, refreshPrices, refreshing } = useStore()

  useEffect(() => {
    fetchHoldings()
    fetchSummary()
  }, [])

  const hasData = summary && summary.holdings_count > 0
  const mfCategory = summary?.allocation_by_category ?? {}
  const hasMf = Object.keys(mfCategory).length > 0

  return (
    <div className="flex w-full">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex items-start justify-between gap-4">
          <Topbar title="Dashboard" subtitle="Your unified portfolio across Groww & INDmoney" />
          {hasData && (
            <button
              onClick={refreshPrices}
              disabled={refreshing}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/60 disabled:opacity-50 transition-colors shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "Refreshing..." : "Refresh prices"}
            </button>
          )}
        </div>
        {error ? (
          <p className="text-sm text-rose-400">{error}</p>
        ) : loading && !summary ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : hasData ? (
          <div className="flex flex-col gap-6">
            <NetWorthHero summary={summary} />
            <AssetClassCards holdings={holdings} />
            <Movers holdings={holdings} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AllocationChart data={summary.allocation_by_type} title="Allocation by Asset Type" />
              <AllocationChart data={hasMf ? mfCategory : summary.allocation_by_exchange} title={hasMf ? "Mutual Fund Categories" : "Allocation by Exchange"} />
            </div>
            <HoldingsTable holdings={holdings} />
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card/30 p-12 text-center">
            <p className="text-sm text-muted-foreground">No data yet. Import a CSV or Excel file to get started.</p>
          </div>
        )}
      </main>
    </div>
  )
}

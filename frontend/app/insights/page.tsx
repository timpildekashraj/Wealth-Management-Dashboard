"use client"
import { useEffect } from "react"
import { useStore } from "@/lib/store"
import Sidebar from "@/components/layout/sidebar"
import Topbar from "@/components/layout/topbar"
import InsightsPanel from "@/components/insights/insights-panel"

export default function InsightsPage() {
  const { insights, movers, recommendations, fetchInsights, loading, error } = useStore()

  useEffect(() => { fetchInsights() }, [])

  return (
    <div className="flex w-full">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <Topbar title="AI Insights" subtitle="Live analysis powered by Gemini + web search" />
        {error ? (
          <p className="text-sm text-rose-400">{error}</p>
        ) : loading ? (
          <p className="text-sm text-muted-foreground">Generating insights...</p>
        ) : (
          <InsightsPanel insights={insights} movers={movers} recommendations={recommendations} />
        )}
      </main>
    </div>
  )
}

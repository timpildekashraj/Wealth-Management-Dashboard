"use client"
import { RefreshCw } from "lucide-react"
import { useStore } from "@/lib/store"
import ThemeToggle from "./theme-toggle"

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

function sinceLabel(ts: number | null) {
  if (!ts) return "not synced"
  const mins = Math.floor((Date.now() - ts) / 60000)
  return mins < 1 ? "synced just now" : `synced ${mins}m ago`
}

export default function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { refresh, loading, lastSync } = useStore()
  return (
    <header className="flex items-center justify-between gap-4 mb-8">
      <div>
        <p className="text-xs text-muted-foreground">{greeting()}, Rasu</p>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground hidden sm:block">{sinceLabel(lastSync)}</span>
        <button
          onClick={refresh}
          aria-label="Refresh"
          className="grid place-items-center w-9 h-9 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
        <ThemeToggle />
      </div>
    </header>
  )
}

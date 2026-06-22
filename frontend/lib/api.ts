import { Holding, Summary, InsightsResponse, ChatMessage } from "./types"

// Calls go through the same-origin Next.js proxy (app/api/[...path]), which checks
// the session cookie and adds the backend bearer token server-side.
const BASE = "/api"

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, init)
  if (!res.ok) throw new Error(`${path} failed: ${res.status}`)
  return res.json() as Promise<T>
}

export const getHoldings = () => req<Holding[]>("/portfolio/holdings")
export const getSummary = () => req<Summary>("/portfolio/summary")
export const getInsights = () => req<InsightsResponse>("/insights/")
export const refreshPrices = () =>
  req<{ assets_refreshed: number; assets_failed: number }>("/portfolio/refresh", { method: "POST" })

export const sendChat = (message: string, history: ChatMessage[]) =>
  req<{ answer: string }>("/chat/", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message, history }),
  })

export async function uploadCSV(source: "groww" | "indmoney", file: File) {
  const form = new FormData()
  form.append("file", file)
  return req<{ portfolio_id: string; holdings: number; transactions: number }>(
    `/ingest/${source}`,
    { method: "POST", body: form },
  )
}

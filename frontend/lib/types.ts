export type AssetType = "stock" | "mf" | "etf"
export type Exchange = "NSE" | "BSE" | "NASDAQ" | "NYSE" | "OTHER"

export interface Asset {
  id: string
  symbol: string
  name: string
  asset_type: AssetType
  exchange: Exchange | null
  category: string | null
  sub_category: string | null
  amc: string | null
  currency: "INR" | "USD"
}

export interface Holding {
  id: string
  portfolio_id: string
  asset_id: string
  quantity: number
  avg_cost: number
  current_price: number | null
  current_value: number | null
  gain_loss: number | null
  day_change_pct: number | null
  priced_at: string | null
  assets: Asset
  portfolios: { source: string }
}

export interface Summary {
  total_invested: number
  total_current_value: number
  total_gain_loss: number
  total_day_change: number
  total_day_change_pct: number | null
  holdings_count: number
  xirr: number | null
  last_priced_at: string | null
  allocation_by_type: Record<string, number>
  allocation_by_exchange: Record<string, number>
  allocation_by_category: Record<string, number>
}

export interface Insight {
  title: string
  description: string
}

export interface Mover {
  name: string
  day_change_pct: number
  reason: string
}

export type RecAction = "buy" | "sell" | "hold"

export interface Recommendation {
  name: string
  action: RecAction
  rationale: string
  confidence: number
}

export interface InsightsResponse {
  summary: Insight[]
  movers: Mover[]
  recommendations: Recommendation[]
  cached: boolean
}

export interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

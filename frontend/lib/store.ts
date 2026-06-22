import { create } from "zustand"
import { Holding, Summary, Insight, Mover, Recommendation, ChatMessage } from "./types"
import { getHoldings, getSummary, getInsights, uploadCSV, refreshPrices, sendChat } from "./api"

const BACKEND_DOWN = "Cannot reach backend. Is it running on port 8000?"

interface State {
  holdings: Holding[]
  summary: Summary | null
  insights: Insight[]
  movers: Mover[]
  recommendations: Recommendation[]
  chat: ChatMessage[]
  loading: boolean
  refreshing: boolean
  chatLoading: boolean
  error: string | null
  lastSync: number | null
  fetchHoldings: () => Promise<void>
  fetchSummary: () => Promise<void>
  fetchInsights: () => Promise<void>
  refresh: () => Promise<void>
  refreshPrices: () => Promise<void>
  sendMessage: (message: string) => Promise<void>
  uploadCSV: (source: "groww" | "indmoney", file: File) => Promise<{ holdings: number; transactions: number }>
}

export const useStore = create<State>((set, get) => ({
  holdings: [],
  summary: null,
  insights: [],
  movers: [],
  recommendations: [],
  chat: [],
  loading: false,
  refreshing: false,
  chatLoading: false,
  error: null,
  lastSync: null,

  fetchHoldings: async () => {
    set({ loading: true, error: null })
    try {
      const data = await getHoldings()
      set({ holdings: data, loading: false, lastSync: Date.now() })
    } catch {
      set({ loading: false, error: BACKEND_DOWN })
    }
  },

  fetchSummary: async () => {
    try {
      set({ summary: await getSummary() })
    } catch {
      set({ error: BACKEND_DOWN })
    }
  },

  refresh: async () => {
    await Promise.all([get().fetchHoldings(), get().fetchSummary()])
  },

  refreshPrices: async () => {
    set({ refreshing: true, error: null })
    try {
      await refreshPrices()
      await get().refresh()
    } catch {
      set({ error: BACKEND_DOWN })
    } finally {
      set({ refreshing: false })
    }
  },

  fetchInsights: async () => {
    set({ loading: true, error: null })
    try {
      const data = await getInsights()
      set({
        insights: data.summary ?? [],
        movers: data.movers ?? [],
        recommendations: data.recommendations ?? [],
        loading: false,
      })
    } catch {
      set({ loading: false, error: BACKEND_DOWN })
    }
  },

  sendMessage: async (message) => {
    const history = get().chat
    set({ chat: [...history, { role: "user", content: message }], chatLoading: true })
    try {
      const { answer } = await sendChat(message, history)
      set((s) => ({ chat: [...s.chat, { role: "assistant", content: answer }], chatLoading: false }))
    } catch {
      set((s) => ({
        chat: [...s.chat, { role: "assistant", content: "Couldn't reach the assistant. Try again." }],
        chatLoading: false,
      }))
    }
  },

  uploadCSV: async (source, file) => {
    set({ loading: true })
    const res = await uploadCSV(source, file)
    set({ loading: false })
    return res
  },
}))

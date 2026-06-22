"use client"
import { useState } from "react"
import { Send, Bot, User } from "lucide-react"
import { useStore } from "@/lib/store"

const SUGGESTIONS = [
  "Why is my portfolio down today?",
  "Which holding is my biggest risk?",
  "Should I hold or trim my US ETFs?",
]

export default function ChatPanel() {
  const { chat, chatLoading, sendMessage } = useStore()
  const [input, setInput] = useState("")

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const msg = input.trim()
    if (!msg || chatLoading) return
    setInput("")
    sendMessage(msg)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-9rem)] max-w-3xl">
      <div className="flex-1 overflow-auto flex flex-col gap-4 pb-4">
        {chat.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="px-3 py-2 rounded-lg border border-border bg-card/60 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {chat.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "assistant" && (
              <div className="grid place-items-center w-8 h-8 shrink-0 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
            <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
              m.role === "user" ? "bg-violet-600 text-white" : "border border-border bg-card/60 text-foreground"
            }`}>
              {m.content}
            </div>
            {m.role === "user" && (
              <div className="grid place-items-center w-8 h-8 shrink-0 rounded-lg bg-accent">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {chatLoading && <p className="text-sm text-muted-foreground pl-11">Thinking...</p>}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-border pt-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your portfolio..."
          className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-accent/20 text-sm outline-none focus:border-violet-500/40 placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!input.trim() || chatLoading}
          className="grid place-items-center w-11 h-11 shrink-0 rounded-lg text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-90 disabled:opacity-40 transition-opacity"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  )
}

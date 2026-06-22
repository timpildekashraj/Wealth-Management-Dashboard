"use client"
import Sidebar from "@/components/layout/sidebar"
import Topbar from "@/components/layout/topbar"
import ChatPanel from "@/components/chat/chat-panel"

export default function ChatPage() {
  return (
    <div className="flex w-full">
      <Sidebar />
      <main className="flex-1 p-8">
        <Topbar title="Assistant" subtitle="Ask anything about your portfolio — grounded in live data" />
        <ChatPanel />
      </main>
    </div>
  )
}

"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Upload, Sparkles, MessageSquare, Wallet, PanelLeftClose, PanelLeft } from "lucide-react"

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/import", label: "Import", icon: Upload },
  { href: "/insights", label: "AI Insights", icon: Sparkles },
  { href: "/chat", label: "Assistant", icon: MessageSquare },
]

export default function Sidebar() {
  const path = usePathname()
  const [open, setOpen] = useState(true)

  return (
    <aside className={`${open ? "w-60" : "w-[68px]"} shrink-0 h-screen sticky top-0 flex flex-col gap-1 p-3 border-r border-border bg-card/40 backdrop-blur transition-all duration-200`}>
      <div className="flex items-center gap-2.5 px-1.5 py-3 mb-3">
        <div className="grid place-items-center w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/20">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        {open && (
          <div className="leading-tight">
            <p className="text-sm font-semibold">Wealth</p>
            <p className="text-xs text-muted-foreground">Intelligence</p>
          </div>
        )}
      </div>

      {links.map(({ href, label, icon: Icon }) => {
        const active = path === href
        return (
          <Link
            key={href}
            href={href}
            title={label}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              active ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${active ? "text-violet-400" : ""}`} />
            {open && label}
          </Link>
        )
      })}

      <button
        onClick={() => setOpen((o) => !o)}
        className="mt-auto flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors"
      >
        {open ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
        {open && "Collapse"}
      </button>
    </aside>
  )
}

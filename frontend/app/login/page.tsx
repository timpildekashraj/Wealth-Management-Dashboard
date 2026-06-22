import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { Wallet, Lock } from "lucide-react"
import { signSession, SESSION_COOKIE, cookieOptions } from "@/lib/session"

async function login(formData: FormData) {
  "use server"
  const password = formData.get("password")
  if (typeof password === "string" && password === process.env.APP_PASSWORD) {
    const store = await cookies()
    store.set(SESSION_COOKIE, await signSession(), cookieOptions)
    redirect("/dashboard")
  }
  redirect("/login?error=1")
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div className="flex-1 grid place-items-center p-6">
      <form
        action={login}
        className="w-full max-w-sm rounded-2xl border border-border bg-card/60 p-8 backdrop-blur space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <div className="grid place-items-center w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/20">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Wealth Intelligence</p>
            <p className="text-xs text-muted-foreground">Sign in to continue</p>
          </div>
        </div>

        <label className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border bg-accent/20 focus-within:border-violet-500/40">
          <Lock className="w-4 h-4 text-muted-foreground" />
          <input
            type="password"
            name="password"
            autoFocus
            placeholder="Password"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>

        {error && <p className="text-sm text-rose-400">Incorrect password. Try again.</p>}

        <button
          type="submit"
          className="w-full px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-90 transition-opacity"
        >
          Unlock
        </button>
      </form>
    </div>
  )
}

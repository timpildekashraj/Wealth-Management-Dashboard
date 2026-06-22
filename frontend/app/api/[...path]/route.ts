import { cookies } from "next/headers"
import { SESSION_COOKIE, verifyToken } from "@/lib/session"

// Same-origin proxy to the FastAPI backend. Verifies the session cookie and
// injects the backend bearer token server-side, so the token never reaches the browser.
const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8000"
const TOKEN = process.env.APP_API_TOKEN

type Ctx = { params: Promise<{ path: string[] }> }

async function isAuthed(): Promise<boolean> {
  const store = await cookies()
  return verifyToken(store.get(SESSION_COOKIE)?.value)
}

async function forward(request: Request, path: string[]): Promise<Response> {
  if (!(await isAuthed())) return new Response("Unauthorized", { status: 401 })

  const search = new URL(request.url).search
  const target = `${BACKEND}/${path.join("/")}${search}`

  const headers = new Headers()
  const contentType = request.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)
  if (TOKEN) headers.set("authorization", `Bearer ${TOKEN}`)

  const init: RequestInit = { method: request.method, headers }
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer()
  }

  const res = await fetch(target, init)
  return new Response(res.body, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") ?? "application/json" },
  })
}

export async function GET(request: Request, ctx: Ctx) {
  return forward(request, (await ctx.params).path)
}

export async function POST(request: Request, ctx: Ctx) {
  return forward(request, (await ctx.params).path)
}

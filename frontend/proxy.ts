import { NextRequest, NextResponse } from "next/server"
import { SESSION_COOKIE, verifyToken } from "@/lib/session"

// Next.js 16: replaces middleware.ts. Gates pages; the /api proxy guards data itself.
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (await verifyToken(token)) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = "/login"
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ["/((?!api|login|_next/static|_next/image|favicon.ico).*)"],
}

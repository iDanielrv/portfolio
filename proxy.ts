import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

/** /management só abre com sessão válida; sem ela, vai para a tela de login. */
export async function proxy(request: NextRequest) {
  const { pathname, search, hash } = request.nextUrl;
  if (pathname === "/management/login") return NextResponse.next();
  if (await verifySession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();

  const url = new URL("/management/login", request.url);
  url.searchParams.set("next", pathname + search + hash);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/management", "/management/:path*"],
};

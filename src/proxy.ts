import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/proxy";

// Next.js 16: "proxy" reemplaza a "middleware".
const intl = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const { response, user } = await updateSession(request);
    const isLogin = pathname === "/admin/login";
    if (!user && !isLogin) {
      const to = request.nextUrl.clone();
      to.pathname = "/admin/login";
      to.search = "";
      return NextResponse.redirect(to);
    }
    if (user && isLogin) {
      const to = request.nextUrl.clone();
      to.pathname = "/admin";
      return NextResponse.redirect(to);
    }
    return response;
  }
  return intl(request);
}

export const config = {
  // Sitio público con idiomas + /admin con sesión; /api y archivos quedan fuera
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};

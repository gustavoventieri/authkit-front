import { NextResponse, type NextRequest } from "next/server";
import { guestRoutes, publicRoutes, routes, SESSION_COOKIE } from "@/config/app";
import { REDIRECT_PARAM } from "@/lib/redirect";

/**
 * Checagem otimista pela presença do cookie de sessão: só decide para onde mandar o usuário.
 * Quem valida a sessão e as permissões é a API em cada requisição.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (publicRoutes.includes(pathname)) return NextResponse.next();

  const hasSession = request.cookies.has(SESSION_COOKIE);
  const isGuestRoute = guestRoutes.includes(pathname);

  if (hasSession && isGuestRoute) {
    return NextResponse.redirect(new URL(routes.home, request.url));
  }

  if (!hasSession && !isGuestRoute) {
    const signIn = new URL(routes.signIn, request.url);
    if (pathname !== routes.home) signIn.searchParams.set(REDIRECT_PARAM, `${pathname}${search}`);
    return NextResponse.redirect(signIn);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|.*\\.(?:svg|png|jpg|ico)$).*)"],
};

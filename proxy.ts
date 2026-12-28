import { NextResponse, type NextRequest } from "next/server";
import { API_PROXY_PATH, guestRoutes, publicRoutes, routes, SESSION_COOKIE } from "@/config/app";
import { serverEnv } from "@/config/server-env";
import { REDIRECT_PARAM } from "@/lib/redirect";

const BYPASS_HEADER = "x-vercel-protection-bypass";

/**
 * /api/* vai para a API pelo servidor: /api/auth/sign-in -> ${API_URL}/auth/sign-in, com o bypass secret do
 * Vercel. Corpo, cookies e Set-Cookie passam direto, então a sessão fica em cookies do próprio front.
 */
function forwardToApi(request: NextRequest) {
  const { API_URL, API_PROTECTION_BYPASS_SECRET } = serverEnv();
  const { pathname, search } = request.nextUrl;
  const target = new URL(`${API_URL.replace(/\/$/, "")}${pathname.slice(API_PROXY_PATH.length)}${search}`);

  const headers = new Headers(request.headers);
  // O navegador nunca escolhe esse header: só o servidor coloca, e só se houver secret
  headers.delete(BYPASS_HEADER);
  if (API_PROTECTION_BYPASS_SECRET) headers.set(BYPASS_HEADER, API_PROTECTION_BYPASS_SECRET);

  return NextResponse.rewrite(target, { request: { headers } });
}

/**
 * Checagem otimista pela presença do cookie de sessão: só decide para onde mandar o usuário.
 * Quem valida a sessão e as permissões é a API em cada requisição.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === API_PROXY_PATH || pathname.startsWith(`${API_PROXY_PATH}/`)) return forwardToApi(request);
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
  // /api passa pelo proxy (repasse para a API); o resto exclui arquivos estáticos
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|.*\\.(?:svg|png|jpg|ico)$).*)"],
};

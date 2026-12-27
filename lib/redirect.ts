import { routes } from "@/config/app";

export const REDIRECT_PARAM = "next";

/** Só caminhos internos: evita open redirect com "//evil.com" ou "https://evil.com". */
export function safeRedirectPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return routes.home;
  }
  return value;
}

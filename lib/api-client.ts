import { API_PROXY_PATH, routes } from "@/config/app";
import { ApiError, SessionExpiredError } from "@/lib/api-error";
import type { ApiErrorBody, ApiResponse } from "@/types";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Rotas autenticadas tentam renovar a sessão uma vez quando o access token expira. */
  auth?: boolean;
};

const REFRESH_PATH = "/sessions/refresh";
const PASSWORD_CHANGE_REQUIRED = "Password change required";

let refreshing: Promise<boolean> | null = null;

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

async function send(path: string, { method = "GET", body }: RequestOptions): Promise<Response> {
  const headers = new Headers({ Accept: "application/json" });

  if (body !== undefined) headers.set("Content-Type", "application/json");

  // CSRF da API (modo SPA): o valor do cookie XSRF-TOKEN volta no header
  const xsrf = readCookie("XSRF-TOKEN");
  if (method !== "GET" && xsrf) headers.set("X-XSRF-TOKEN", decodeURIComponent(xsrf));

  return fetch(`${API_PROXY_PATH}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
  });
}

/** Uma única renovação por vez: requisições paralelas que deram 401 esperam a mesma. */
function refreshSession(): Promise<boolean> {
  refreshing ??= send(REFRESH_PATH, { method: "POST" })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as Partial<ApiErrorBody> | null;
  return new ApiError(response.status, body?.message ?? "Something went wrong. Please try again.");
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  let response = await send(path, options);

  if (response.status === 401 && options.auth) {
    if (!(await refreshSession())) throw new SessionExpiredError();
    response = await send(path, options);
    if (response.status === 401) throw new SessionExpiredError();
  }

  if (!response.ok) {
    const error = await toApiError(response);
    // A API só libera /me e a troca de senha enquanto a senha é temporária
    if (error.status === 403 && error.message === PASSWORD_CHANGE_REQUIRED && typeof window !== "undefined") {
      if (window.location.pathname !== routes.setPassword) window.location.replace(routes.setPassword);
    }
    throw error;
  }

  return (await response.json()) as ApiResponse<T>;
}

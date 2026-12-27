import { apiRequest } from "@/lib/api-client";

export const sessionService = {
  /** A API limpa os cookies de sessão mesmo se o refresh token já não for válido. */
  logout: () => apiRequest<null>("/sessions/logout", { method: "POST" }),
};

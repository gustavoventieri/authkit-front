import { apiRequest } from "@/lib/api-client";
import type { Session } from "@/types";

export const sessionService = {
  /** A API limpa os cookies de sessão mesmo se o refresh token já não for válido. */
  logout: () => apiRequest<null>("/sessions/logout", { method: "POST" }),

  /** Sessões ativas, mais recentes primeiro; a desta aba vem com current = true. */
  list: async () => (await apiRequest<Session[]>("/sessions", { auth: true })).data,

  revoke: (sessionId: string) =>
    apiRequest<null>(`/sessions/revoke/${encodeURIComponent(sessionId)}`, { method: "DELETE", auth: true }),
};

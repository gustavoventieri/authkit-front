"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionService } from "@/services/session.service";

export const sessionKeys = {
  all: ["account", "sessions"] as const,
};

export function useSessions() {
  return useQuery({ queryKey: sessionKeys.all, queryFn: sessionService.list });
}

/** Encerra uma ou várias sessões (uma chamada por sessão) e recarrega a lista. */
export function useRevokeSessions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionIds: string[]) => {
      for (const sessionId of sessionIds) await sessionService.revoke(sessionId);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: sessionKeys.all }),
  });
}

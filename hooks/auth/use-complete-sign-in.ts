"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { authKeys } from "@/hooks/auth/query-keys";
import { routes } from "@/config/app";
import { clearFlowStorage } from "@/hooks/ui/use-persisted-step";

/** Depois que a API grava os cookies de sessão: recarrega o usuário e entra na área logada. */
export function useCompleteSignIn() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useCallback(
    (destination: string = routes.home) => {
      clearFlowStorage();
      queryClient.removeQueries({ queryKey: authKeys.me });
      router.replace(destination);
      router.refresh();
    },
    [queryClient, router],
  );
}

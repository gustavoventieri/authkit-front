"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { routes } from "@/config/app";
import { clearFlowStorage } from "@/hooks/ui/use-persisted-step";
import { sessionService } from "@/services/session.service";

/** Tempo mínimo da tela de saída, para ela não piscar quando a API responde rápido. */
const MIN_SIGN_OUT_MS = 700;

/**
 * Termina com um carregamento completo da página (não router.replace): com cacheComponents o Next guarda
 * as telas visitadas com o estado, e o login voltaria na etapa de MFA, com o código ainda preenchido.
 * O recarregamento também descarta tudo o que estava em memória.
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    // Mesmo com erro a API limpa os cookies; o usuário sai de qualquer jeito
    mutationFn: () =>
      Promise.all([
        sessionService.logout().catch(() => null),
        new Promise((resolve) => setTimeout(resolve, MIN_SIGN_OUT_MS)),
      ]),
    onSettled: () => {
      queryClient.clear();
      clearFlowStorage();
      window.location.replace(routes.signIn);
    },
  });
}

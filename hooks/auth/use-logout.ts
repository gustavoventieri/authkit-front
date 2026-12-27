"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { routes } from "@/config/app";
import { sessionService } from "@/services/session.service";

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    // Mesmo com erro a API limpa os cookies; o usuário sai de qualquer jeito
    mutationFn: () => sessionService.logout().catch(() => null),
    onSettled: () => {
      queryClient.clear();
      router.replace(routes.signIn);
      router.refresh();
    },
  });
}

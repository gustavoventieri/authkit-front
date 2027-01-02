"use client";

import { useEffect, useEffectEvent } from "react";
import { toast } from "sonner";
import { isChallengeExpired } from "@/lib/api-messages";

/**
 * Quando o desafio de MFA deixa de valer, não adianta ficar na etapa: avisa no canto da tela e chama
 * onExpired, que leva de volta ao início do login.
 */
export function useChallengeExpiry(errors: unknown[], onExpired: () => void) {
  const expired = errors.find(isChallengeExpired);
  // O callback muda a cada render, mas o aviso deve sair uma vez por erro
  const handleExpired = useEffectEvent(onExpired);

  useEffect(() => {
    if (!expired) return;
    toast.error("Your sign-in expired", {
      description: "It took too long or had too many wrong codes. Sign in again to continue.",
      position: "bottom-right",
    });
    handleExpired();
  }, [expired]);
}

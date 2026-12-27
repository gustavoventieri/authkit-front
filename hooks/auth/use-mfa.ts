"use client";

import { useMutation } from "@tanstack/react-query";
import { mfaService } from "@/services/mfa.service";

export function useSetupTotp() {
  return useMutation({
    mutationFn: ({ mfaToken, emailCode }: { mfaToken: string; emailCode?: string }) =>
      mfaService.setupTotp(mfaToken, emailCode),
  });
}

export function useConfirmTotpSetup() {
  return useMutation({ mutationFn: mfaService.confirmTotpSetup });
}

export function useVerifyTotp() {
  return useMutation({ mutationFn: mfaService.verifyTotp });
}

export function useRecoveryCodeSignIn() {
  return useMutation({
    mutationFn: ({ mfaToken, recoveryCode }: { mfaToken: string; recoveryCode: string }) =>
      mfaService.signInWithRecoveryCode(mfaToken, recoveryCode),
  });
}

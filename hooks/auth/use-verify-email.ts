"use client";

import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";

export function useVerifyEmail() {
  return useMutation({ mutationFn: authService.verifyEmail });
}

export function useResendVerificationCode() {
  return useMutation({ mutationFn: authService.resendVerificationCode });
}

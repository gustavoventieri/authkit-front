"use client";

import { useMutation } from "@tanstack/react-query";
import { passwordService } from "@/services/password.service";

export function useForgotPassword() {
  return useMutation({ mutationFn: passwordService.forgotPassword });
}

export function useVerifyResetCode() {
  return useMutation({ mutationFn: passwordService.verifyResetCode });
}

export function useResetPassword() {
  return useMutation({ mutationFn: passwordService.resetPassword });
}

export function useChangePassword() {
  return useMutation({ mutationFn: passwordService.changePassword });
}

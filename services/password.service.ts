import { apiRequest } from "@/lib/api-client";

export type ResetPasswordInput = { email: string; code: string; newPassword: string };

export const passwordService = {
  forgotPassword: (email: string) =>
    apiRequest<null>("/auth/password/forgot", { method: "POST", body: { email } }),

  resetPassword: ({ email, code, newPassword }: ResetPasswordInput) =>
    apiRequest<null>("/auth/password/reset", { method: "POST", body: { email, codeOtp: code, newPassword } }),
};

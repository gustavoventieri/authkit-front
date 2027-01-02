import { apiRequest } from "@/lib/api-client";

export type VerifyResetCodeInput = { email: string; code: string };

export type ChangePasswordInput = { currentPassword: string; newPassword: string };

export type ResetPasswordInput = { email: string; code: string; newPassword: string };

export const passwordService = {
  forgotPassword: (email: string) =>
    apiRequest<null>("/auth/password/forgot", { method: "POST", body: { email } }),

  /** Só confere o código; ele continua válido para a redefinição. */
  verifyResetCode: ({ email, code }: VerifyResetCodeInput) =>
    apiRequest<null>("/auth/password/verify", { method: "POST", body: { email, codeOtp: code } }),

  resetPassword: ({ email, code, newPassword }: ResetPasswordInput) =>
    apiRequest<null>("/auth/password/reset", { method: "POST", body: { email, codeOtp: code, newPassword } }),

  /** Senha de quem está logado; a API encerra todas as sessões e limpa os cookies. */
  changePassword: (input: ChangePasswordInput) =>
    apiRequest<null>("/me/password", { method: "POST", body: input, auth: true }),
};

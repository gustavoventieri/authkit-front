import { apiRequest } from "@/lib/api-client";
import type { MfaChallenge } from "@/types";

export type SignUpInput = { name: string; email: string; password: string };
export type SignInInput = { email: string; password: string };
export type VerifyEmailInput = { email: string; code: string };

export const authService = {
  signUp: (input: SignUpInput) =>
    apiRequest<null>("/auth/sign-up", { method: "POST", body: input }),

  signIn: async (input: SignInInput) =>
    (await apiRequest<MfaChallenge>("/auth/sign-in", { method: "POST", body: input })).data,

  verifyEmail: async ({ email, code }: VerifyEmailInput) =>
    (await apiRequest<MfaChallenge>("/auth/verify-email", { method: "POST", body: { email, codeOtp: code } })).data,

  resendVerificationCode: (email: string) =>
    apiRequest<null>("/auth/verify-email/resend", { method: "POST", body: { email } }),
};

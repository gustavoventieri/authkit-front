import { apiRequest } from "@/lib/api-client";
import type { MfaChallenge } from "@/types";

export type SignInInput = { email: string; password: string };

/** Cadastro público desativado: as contas são criadas por um admin (Settings → Users). */
export const authService = {
  signIn: async (input: SignInInput) =>
    (await apiRequest<MfaChallenge>("/auth/sign-in", { method: "POST", body: input })).data,
};

import { apiRequest } from "@/lib/api-client";
import type { RecoveryCodes, TotpSetup } from "@/types";

export type MfaCodeInput = { mfaToken: string; code: string };

export const mfaService = {
  /** emailCode só é exigido quando o desafio veio do sign-in (emailCodeRequired). */
  setupTotp: async (mfaToken: string, emailCode = "") =>
    (await apiRequest<TotpSetup>("/auth/mfa/totp/setup", { method: "POST", body: { mfaToken, emailCode } })).data,

  confirmTotpSetup: async (input: MfaCodeInput) =>
    (await apiRequest<RecoveryCodes>("/auth/mfa/totp/setup/confirm", { method: "POST", body: input })).data,

  verifyTotp: (input: MfaCodeInput) =>
    apiRequest<null>("/auth/mfa/totp/verify", { method: "POST", body: input }),

  signInWithRecoveryCode: (mfaToken: string, recoveryCode: string) =>
    apiRequest<null>("/auth/mfa/recovery", { method: "POST", body: { mfaToken, recoveryCode } }),
};

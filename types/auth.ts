export type MfaChallengeStatus = "MFA_REQUIRED" | "MFA_SETUP_REQUIRED";

export type MfaChallenge = {
  status: MfaChallengeStatus;
  mfaToken: string;
  expiresAt: string;
  emailCodeRequired: boolean;
};

export type TotpSetup = {
  secret: string;
  otpAuthUri: string;
  qrCode: string;
};

export type RecoveryCodes = {
  recoveryCodes: string[];
};

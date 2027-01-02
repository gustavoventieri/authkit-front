"use client";

import { AuthCard } from "@/components/auth/auth-card";
import { MfaSetupStep } from "@/components/auth/mfa-setup-step";
import { MfaVerifyStep } from "@/components/auth/mfa-verify-step";
import { RecoveryCodesStep } from "@/components/auth/recovery-codes-step";
import { SignInForm } from "@/components/auth/sign-in-form";
import { FLOW_STORAGE_KEYS } from "@/config/app";
import { useCompleteSignIn } from "@/hooks/auth/use-complete-sign-in";
import { challengeIsValid, usePersistedStep } from "@/hooks/ui/use-persisted-step";
import { REDIRECT_PARAM, safeRedirectPath } from "@/lib/redirect";
import type { MfaChallenge } from "@/types";

type Step =
  | { name: "credentials" }
  | { name: "mfa-verify"; challenge: MfaChallenge }
  | { name: "mfa-setup"; challenge: MfaChallenge }
  | { name: "recovery-codes"; codes: string[] };

function stepForChallenge(challenge: MfaChallenge): Step {
  return challenge.status === "MFA_REQUIRED" ? { name: "mfa-verify", challenge } : { name: "mfa-setup", challenge };
}

/**
 * Lido só ao concluir o login: ler o ?next durante a renderização (useSearchParams) obrigaria um
 * Suspense, e a página mostraria um carregamento antes do formulário.
 */
function destination() {
  return safeRedirectPath(new URLSearchParams(window.location.search).get(REDIRECT_PARAM));
}

/** Os códigos de recuperação não são guardados: são segredos e só aparecem uma vez. */
function toStored(step: Step): Step | null {
  return step.name === "credentials" || step.name === "recovery-codes" ? null : step;
}

function isValid(step: Step) {
  return step.name === "mfa-verify" || step.name === "mfa-setup" ? challengeIsValid(step.challenge) : false;
}

export function SignInFlow() {
  const [step, setStep] = usePersistedStep<Step>(FLOW_STORAGE_KEYS.signIn, { name: "credentials" }, { toStored, isValid });
  const completeSignIn = useCompleteSignIn();

  switch (step.name) {
    case "mfa-verify":
      return (
        <MfaVerifyStep
          challenge={step.challenge}
          onVerified={() => completeSignIn(destination())}
          onExpired={() => setStep({ name: "credentials" })}
        />
      );
    case "mfa-setup":
      return (
        <MfaSetupStep
          challenge={step.challenge}
          onCompleted={(codes) => setStep({ name: "recovery-codes", codes })}
          onExpired={() => setStep({ name: "credentials" })}
        />
      );
    case "recovery-codes":
      return <RecoveryCodesStep codes={step.codes} onContinue={() => completeSignIn(destination())} />;
    default:
      return (
        <AuthCard
          title="Welcome back"
          description="Sign in to reach your platforms."
          footer={<p>Need an account? Ask your administrator.</p>}
        >
          <SignInForm onChallenge={(challenge) => setStep(stepForChallenge(challenge))} />
        </AuthCard>
      );
  }
}

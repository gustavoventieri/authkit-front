"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { MfaSetupStep } from "@/components/auth/mfa-setup-step";
import { MfaVerifyStep } from "@/components/auth/mfa-verify-step";
import { RecoveryCodesStep } from "@/components/auth/recovery-codes-step";
import { SignInForm } from "@/components/auth/sign-in-form";
import { VerifyEmailStep } from "@/components/auth/verify-email-step";
import { routes } from "@/config/app";
import { useCompleteSignIn } from "@/hooks/auth/use-complete-sign-in";
import { REDIRECT_PARAM, safeRedirectPath } from "@/lib/redirect";
import type { MfaChallenge } from "@/types";

type Step =
  | { name: "credentials" }
  | { name: "verify-email"; email: string }
  | { name: "mfa-verify"; challenge: MfaChallenge }
  | { name: "mfa-setup"; challenge: MfaChallenge }
  | { name: "recovery-codes"; codes: string[] };

function stepForChallenge(challenge: MfaChallenge): Step {
  return challenge.status === "MFA_REQUIRED" ? { name: "mfa-verify", challenge } : { name: "mfa-setup", challenge };
}

export function SignInFlow() {
  const [step, setStep] = useState<Step>({ name: "credentials" });
  const destination = safeRedirectPath(useSearchParams().get(REDIRECT_PARAM));
  const completeSignIn = useCompleteSignIn();

  switch (step.name) {
    case "verify-email":
      return (
        <VerifyEmailStep
          email={step.email}
          codeAlreadySent={false}
          onVerified={(challenge) => setStep(stepForChallenge(challenge))}
        />
      );
    case "mfa-verify":
      return <MfaVerifyStep challenge={step.challenge} onVerified={() => completeSignIn(destination)} />;
    case "mfa-setup":
      return <MfaSetupStep challenge={step.challenge} onCompleted={(codes) => setStep({ name: "recovery-codes", codes })} />;
    case "recovery-codes":
      return <RecoveryCodesStep codes={step.codes} onContinue={() => completeSignIn(destination)} />;
    default:
      return (
        <AuthCard
          title="Welcome back"
          description="Sign in to continue to your links."
          footer={
            <p>
              New here?{" "}
              <Link href={routes.signUp} className="font-medium text-link underline underline-offset-4 hover:decoration-2">
                Create an account
              </Link>
            </p>
          }
        >
          <SignInForm
            onChallenge={(challenge) => setStep(stepForChallenge(challenge))}
            onEmailNotVerified={(email) => setStep({ name: "verify-email", email })}
          />
        </AuthCard>
      );
  }
}

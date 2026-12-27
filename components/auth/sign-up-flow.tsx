"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { MfaSetupStep } from "@/components/auth/mfa-setup-step";
import { RecoveryCodesStep } from "@/components/auth/recovery-codes-step";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { VerifyEmailStep } from "@/components/auth/verify-email-step";
import { routes } from "@/config/app";
import { useCompleteSignIn } from "@/hooks/auth/use-complete-sign-in";
import type { MfaChallenge } from "@/types";

type Step =
  | { name: "form" }
  | { name: "verify-email"; email: string }
  | { name: "mfa-setup"; challenge: MfaChallenge }
  | { name: "recovery-codes"; codes: string[] };

/** O mfaToken fica só em memória: recarregar a página recomeça o fluxo, por segurança. */
export function SignUpFlow() {
  const [step, setStep] = useState<Step>({ name: "form" });
  const completeSignIn = useCompleteSignIn();

  switch (step.name) {
    case "verify-email":
      return (
        <VerifyEmailStep
          email={step.email}
          codeAlreadySent
          onVerified={(challenge) => setStep({ name: "mfa-setup", challenge })}
        />
      );
    case "mfa-setup":
      return <MfaSetupStep challenge={step.challenge} onCompleted={(codes) => setStep({ name: "recovery-codes", codes })} />;
    case "recovery-codes":
      return <RecoveryCodesStep codes={step.codes} onContinue={() => completeSignIn()} />;
    default:
      return (
        <AuthCard
          title="Create your account"
          description="It only takes a minute."
          footer={
            <p>
              Already have an account?{" "}
              <Link href={routes.signIn} className="font-medium text-link underline underline-offset-4 hover:decoration-2">
                Sign in
              </Link>
            </p>
          }
        >
          <SignUpForm onSignedUp={(email) => setStep({ name: "verify-email", email })} />
        </AuthCard>
      );
  }
}

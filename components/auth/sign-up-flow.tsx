"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { MfaSetupStep } from "@/components/auth/mfa-setup-step";
import { RecoveryCodesStep } from "@/components/auth/recovery-codes-step";
import { SignUpForm } from "@/components/auth/sign-up-form";
import type { SignUpValues } from "@/schemas/auth";
import { VerifyEmailStep } from "@/components/auth/verify-email-step";
import { FLOW_STORAGE_KEYS, routes } from "@/config/app";
import { useCompleteSignIn } from "@/hooks/auth/use-complete-sign-in";
import { challengeIsValid, usePersistedStep } from "@/hooks/ui/use-persisted-step";
import type { MfaChallenge } from "@/types";

type Step =
  | { name: "form"; values?: SignUpValues }
  | { name: "verify-email"; values: SignUpValues }
  | { name: "mfa-setup"; challenge: MfaChallenge }
  | { name: "recovery-codes"; codes: string[] };

/** Sobrevive ao refresh sem guardar senhas nem os códigos de recuperação. */
function toStored(step: Step): Step | null {
  if (step.name === "verify-email") return { ...step, values: { ...step.values, password: "", confirmPassword: "" } };
  return step.name === "mfa-setup" ? step : null;
}

function isValid(step: Step) {
  return step.name === "mfa-setup" ? challengeIsValid(step.challenge) : step.name === "verify-email";
}

export function SignUpFlow() {
  const [step, setStep] = usePersistedStep<Step>(FLOW_STORAGE_KEYS.signUp, { name: "form" }, { toStored, isValid });
  const completeSignIn = useCompleteSignIn();
  const router = useRouter();

  switch (step.name) {
    case "verify-email":
      return (
        <VerifyEmailStep
          email={step.values.email}
          codeAlreadySent
          onVerified={(challenge) => setStep({ name: "mfa-setup", challenge })}
          // O cadastro pendente com o e-mail errado não bloqueia ninguém: a API o atualiza se o dono se cadastrar
          onChangeEmail={() => setStep({ name: "form", values: step.values })}
        />
      );
    case "mfa-setup":
      return (
        <MfaSetupStep
          challenge={step.challenge}
          onCompleted={(codes) => setStep({ name: "recovery-codes", codes })}
          // A conta já existe e está verificada: o caminho agora é o login
          onExpired={() => {
            setStep({ name: "form" });
            router.replace(routes.signIn);
          }}
        />
      );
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
          <SignUpForm initialValues={step.values} onSignedUp={(values) => setStep({ name: "verify-email", values })} />
        </AuthCard>
      );
  }
}

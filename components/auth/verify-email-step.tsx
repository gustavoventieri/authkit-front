"use client";

import { toast } from "sonner";
import { AuthCard } from "@/components/auth/auth-card";
import { CodeForm } from "@/components/auth/code-form";
import { useFocusedAuthLayout } from "@/components/layout/auth-layout-context";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { useResendVerificationCode, useVerifyEmail } from "@/hooks/auth/use-verify-email";
import { useCountdown } from "@/hooks/ui/use-countdown";
import { getErrorMessage } from "@/lib/api-messages";
import type { MfaChallenge } from "@/types";

type VerifyEmailStepProps = {
  email: string;
  /** true quando o código acabou de ser enviado (cadastro); false quando veio do sign-in. */
  codeAlreadySent: boolean;
  onVerified: (challenge: MfaChallenge) => void;
  /** Volta ao formulário anterior para corrigir um e-mail digitado errado. */
  onChangeEmail: () => void;
};

export function VerifyEmailStep({ email, codeAlreadySent, onVerified, onChangeEmail }: VerifyEmailStepProps) {
  useFocusedAuthLayout();
  const verify = useVerifyEmail();
  const resend = useResendVerificationCode();
  const cooldown = useCountdown(codeAlreadySent ? env.NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS : 0);

  function handleResend() {
    resend.mutate(email, {
      onSuccess: () => {
        toast.success("If your account still needs verification, a new code is on its way.");
        cooldown.start(env.NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS);
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  }

  return (
    <AuthCard
      focusTitle
      title="Verify your email"
      description={
        <>
          {codeAlreadySent ? "We sent a 6-digit code to " : "Your email is not verified yet. Request a code for "}
          <strong className="font-medium text-foreground">{email}</strong>.{" "}
          <button
            type="button"
            onClick={onChangeEmail}
            className="rounded-sm font-medium text-link underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Wrong email? Change it
          </button>
        </>
      }
    >
      <CodeForm
        id="email-code"
        label="Verification code"
        submitLabel="Verify email"
        pendingLabel="Verifying…"
        pending={verify.isPending}
        error={verify.error ? getErrorMessage(verify.error) : null}
        onSubmit={(code) => verify.mutate({ email, code }, { onSuccess: onVerified })}
      >
        <Button type="button" variant="ghost" onClick={handleResend} disabled={cooldown.running || resend.isPending}>
          {cooldown.running ? `Resend code in ${cooldown.seconds}s` : codeAlreadySent ? "Resend code" : "Send code"}
        </Button>
      </CodeForm>
    </AuthCard>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthCard } from "@/components/auth/auth-card";
import { useFocusedAuthLayout } from "@/components/layout/auth-layout-context";
import { CodeForm } from "@/components/auth/code-form";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useChallengeExpiry } from "@/hooks/auth/use-challenge-expiry";
import { useRecoveryCodeSignIn, useVerifyTotp } from "@/hooks/auth/use-mfa";
import { getErrorMessage } from "@/lib/api-messages";
import { recoveryCodeFormSchema } from "@/schemas/auth";
import type { MfaChallenge } from "@/types";


type MfaVerifyStepProps = {
  challenge: MfaChallenge;
  onVerified: () => void;
  /** O desafio deixou de valer: volta ao início do login. */
  onExpired: () => void;
};

export function MfaVerifyStep({ challenge, onVerified, onExpired }: MfaVerifyStepProps) {
  useFocusedAuthLayout();
  const [useRecovery, setUseRecovery] = useState(false);
  const verify = useVerifyTotp();
  const recovery = useRecoveryCodeSignIn();
  useChallengeExpiry([verify.error, recovery.error], onExpired);
  const form = useForm({ resolver: zodResolver(recoveryCodeFormSchema), defaultValues: { recoveryCode: "" } });

  if (useRecovery) {
    const error = form.formState.errors.recoveryCode;
    return (
      <AuthCard focusTitle title="Use a recovery code" description="Enter one of the recovery codes you saved when you set up two-factor authentication.">
        <form
          noValidate
          onSubmit={form.handleSubmit(({ recoveryCode }) =>
            recovery.mutate({ mfaToken: challenge.mfaToken, recoveryCode }, { onSuccess: onVerified }),
          )}
        >
          <FieldGroup>
            <FormAlert message={recovery.error ? getErrorMessage(recovery.error) : null} />
            <Field data-invalid={!!error}>
              <FieldLabel htmlFor="recovery-code">Recovery code</FieldLabel>
              <Input
                id="recovery-code"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={!!error}
                aria-describedby={error ? "recovery-code-error" : undefined}
                {...form.register("recoveryCode")}
              />
              <FieldError id="recovery-code-error" errors={[error]} />
            </Field>
            <SubmitButton pending={recovery.isPending} pendingLabel="Signing in…">
              Sign in
            </SubmitButton>
            <Button type="button" variant="ghost" onClick={() => setUseRecovery(false)}>
              Use your authenticator app instead
            </Button>
          </FieldGroup>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard focusTitle title="Two-factor authentication" description="Enter the 6-digit code from your authenticator app.">
      <CodeForm
        id="mfa-code"
        label="Authentication code"
        submitLabel="Sign in"
        pendingLabel="Signing in…"
        pending={verify.isPending}
        error={verify.error ? getErrorMessage(verify.error) : null}
        onSubmit={(code) => verify.mutate({ mfaToken: challenge.mfaToken, code }, { onSuccess: onVerified })}
      >
        <Button type="button" variant="ghost" onClick={() => setUseRecovery(true)}>
          Use a recovery code
        </Button>
      </CodeForm>
    </AuthCard>
  );
}

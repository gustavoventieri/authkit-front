"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { AuthCard } from "@/components/auth/auth-card";
import { OTP_LABEL, OTP_MESSAGE, OtpField } from "@/components/auth/otp-field";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { routes } from "@/config/app";
import { env } from "@/config/env";
import { useForgotPassword, useResetPassword } from "@/hooks/auth/use-password-reset";
import { useCountdown } from "@/hooks/ui/use-countdown";
import { isApiError } from "@/lib/api-error";
import { getErrorMessage } from "@/lib/api-messages";
import { MAX_PASSWORD_LENGTH } from "@/data/password-rules";
import { emailSchema, otpSchema, passwordSchema } from "@/lib/validation";

const requestSchema = z.object({ email: emailSchema });

const resetSchema = z
  .object({
    code: otpSchema,
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  });

type Step = { name: "request" } | { name: "reset"; email: string } | { name: "done" };

const backToSignIn = (
  <Link href={routes.signIn} className="font-medium text-link underline underline-offset-4 hover:decoration-2">
    Back to sign in
  </Link>
);

function RequestStep({ onRequested }: { onRequested: (email: string) => void }) {
  const forgot = useForgotPassword();
  const form = useForm({ resolver: zodResolver(requestSchema), defaultValues: { email: "" } });
  const error = form.formState.errors.email;

  return (
    <AuthCard title="Reset your password" description="Enter your email and we'll send you a 6-digit code." footer={backToSignIn}>
      <form noValidate onSubmit={form.handleSubmit(({ email }) => forgot.mutate(email, { onSuccess: () => onRequested(email) }))}>
        <FieldGroup>
          <FormAlert message={forgot.error ? getErrorMessage(forgot.error) : null} />
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-invalid={!!error}
              aria-describedby={error ? "email-error" : undefined}
              {...form.register("email")}
            />
            <FieldError id="email-error" errors={[error]} />
          </Field>
          <SubmitButton pending={forgot.isPending} pendingLabel="Sending code…">
            Send code
          </SubmitButton>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}

/** Códigos inválidos e e-mails desconhecidos recebem a mesma mensagem da API. */
function resetErrorMessage(error: unknown): string {
  if (isApiError(error, 404) || isApiError(error, 400)) {
    return "This code is invalid or has expired. Check the code or request a new one.";
  }
  return getErrorMessage(error);
}

function ResetStep({ email, onReset }: { email: string; onReset: () => void }) {
  const reset = useResetPassword();
  const forgot = useForgotPassword();
  const cooldown = useCountdown(env.NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS);
  const form = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { code: "", newPassword: "", confirmPassword: "" },
  });
  const { errors } = form.formState;
  const newPassword = useWatch({ control: form.control, name: "newPassword" });

  function resend() {
    forgot.mutate(email, {
      onSuccess: () => {
        toast.success("If an account exists for this email, a new code is on its way.");
        cooldown.start(env.NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS);
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  }

  return (
    <AuthCard
      focusTitle
      title="Choose a new password"
      description={
        <>
          If an account exists for <strong className="font-medium text-foreground">{email}</strong>, we sent it a 6-digit code.
        </>
      }
      footer={backToSignIn}
    >
      <form
        noValidate
        onSubmit={form.handleSubmit(({ code, newPassword: password }) =>
          reset.mutate({ email, code, newPassword: password }, { onSuccess: onReset }),
        )}
      >
        <FieldGroup>
          <FormAlert message={reset.error ? resetErrorMessage(reset.error) : null} />
          <Controller
            control={form.control}
            name="code"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="reset-code" className={OTP_LABEL}>
                  Code
                </FieldLabel>
                <OtpField
                  id="reset-code"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={fieldState.invalid}
                  describedBy={fieldState.error ? "reset-code-error" : undefined}
                  disabled={reset.isPending}
                />
                <FieldError id="reset-code-error" errors={[fieldState.error]} className={OTP_MESSAGE} />
              </Field>
            )}
          />
          <Field data-invalid={!!errors.newPassword}>
            <FieldLabel htmlFor="new-password">New password</FieldLabel>
            <PasswordInput
              id="new-password"
              autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
              aria-invalid={!!errors.newPassword}
              aria-describedby={`new-password-requirements${errors.newPassword ? " new-password-error" : ""}`}
              {...form.register("newPassword")}
            />
            <PasswordRequirements id="new-password-requirements" password={newPassword} />
            <FieldError id="new-password-error" errors={[errors.newPassword]} />
          </Field>
          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirm-new-password">Confirm new password</FieldLabel>
            <PasswordInput
              id="confirm-new-password"
              autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
              aria-invalid={!!errors.confirmPassword}
              aria-describedby={errors.confirmPassword ? "confirm-new-password-error" : undefined}
              {...form.register("confirmPassword")}
            />
            <FieldError id="confirm-new-password-error" errors={[errors.confirmPassword]} />
          </Field>
          <SubmitButton pending={reset.isPending} pendingLabel="Updating password…">
            Update password
          </SubmitButton>
          <Button type="button" variant="ghost" onClick={resend} disabled={cooldown.running || forgot.isPending}>
            {cooldown.running ? `Resend code in ${cooldown.seconds}s` : "Resend code"}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}

function DoneStep() {
  return (
    <AuthCard
      focusTitle
      title="Password updated"
      description="For your security, every session was signed out. Sign in again with your new password."
    >
      <div className="flex flex-col items-center gap-4">
        <CircleCheck className="size-10 text-link" aria-hidden="true" />
        <Link href={routes.signIn} className={buttonVariants({ className: "w-full" })}>
          Sign in
        </Link>
      </div>
    </AuthCard>
  );
}

export function ForgotPasswordFlow() {
  const [step, setStep] = useState<Step>({ name: "request" });

  if (step.name === "reset") return <ResetStep email={step.email} onReset={() => setStep({ name: "done" })} />;
  if (step.name === "done") return <DoneStep />;
  return <RequestStep onRequested={(email) => setStep({ name: "reset", email })} />;
}

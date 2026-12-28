"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { AuthCard } from "@/components/auth/auth-card";
import { CodeForm } from "@/components/auth/code-form";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FLOW_STORAGE_KEYS, routes } from "@/config/app";
import { env } from "@/config/env";
import { useForgotPassword, useResetPassword, useVerifyResetCode } from "@/hooks/auth/use-password-reset";
import { useCountdown } from "@/hooks/ui/use-countdown";
import { usePersistedStep } from "@/hooks/ui/use-persisted-step";
import { isApiError } from "@/lib/api-error";
import { getErrorMessage } from "@/lib/api-messages";
import { MAX_PASSWORD_LENGTH } from "@/data/password-rules";
import { emailSchema, passwordSchema } from "@/lib/validation";

const requestSchema = z.object({ email: emailSchema });

const resetSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  });

type Step =
  | { name: "request" }
  | { name: "code"; email: string }
  | { name: "password"; email: string; code: string }
  | { name: "done" };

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

/** Primeiro só o código: a API confere sem gastá-lo, e só então vem a nova senha. */
function CodeStep({ email, onVerified }: { email: string; onVerified: (code: string) => void }) {
  const verify = useVerifyResetCode();
  const forgot = useForgotPassword();
  const cooldown = useCountdown(env.NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS);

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
      title="Check your email"
      description={
        <>
          If an account exists for <strong className="font-medium text-foreground">{email}</strong>, we sent it a 6-digit code.
        </>
      }
      footer={backToSignIn}
    >
      <CodeForm
        id="reset-code"
        label="Code"
        submitLabel="Continue"
        pendingLabel="Checking code…"
        pending={verify.isPending}
        error={verify.error ? resetErrorMessage(verify.error) : null}
        onSubmit={(code) => verify.mutate({ email, code }, { onSuccess: () => onVerified(code) })}
      >
        <Button type="button" variant="ghost" onClick={resend} disabled={cooldown.running || forgot.isPending}>
          {cooldown.running ? `Resend code in ${cooldown.seconds}s` : "Resend code"}
        </Button>
      </CodeForm>
    </AuthCard>
  );
}

function PasswordStep({ email, code, onReset, onBack }: { email: string; code: string; onReset: () => void; onBack: () => void }) {
  const reset = useResetPassword();
  const form = useForm({ resolver: zodResolver(resetSchema), defaultValues: { newPassword: "", confirmPassword: "" } });
  const { errors } = form.formState;
  const newPassword = useWatch({ control: form.control, name: "newPassword" });
  // O código pode expirar entre as duas etapas: nesse caso o usuário volta para pedir outro
  const codeExpired = isApiError(reset.error, 400) || isApiError(reset.error, 404);

  return (
    <AuthCard focusTitle title="Choose a new password" description="Use a password you don't use anywhere else." footer={backToSignIn}>
      <form noValidate onSubmit={form.handleSubmit(({ newPassword: password }) => reset.mutate({ email, code, newPassword: password }, { onSuccess: onReset }))}>
        <FieldGroup>
          <FormAlert message={reset.error ? resetErrorMessage(reset.error) : null} />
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
          {codeExpired && (
            <Button type="button" variant="ghost" onClick={onBack}>
              Enter a new code
            </Button>
          )}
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

// O código de 6 dígitos é guardado na etapa da nova senha: é de uso único e expira em minutos
const toStored = (step: Step): Step | null => (step.name === "code" || step.name === "password" ? step : null);
const isValid = (step: Step) => step.name === "code" || step.name === "password";

export function ForgotPasswordFlow() {
  const [step, setStep] = usePersistedStep<Step>(FLOW_STORAGE_KEYS.forgotPassword, { name: "request" }, { toStored, isValid });

  switch (step.name) {
    case "code":
      return <CodeStep email={step.email} onVerified={(code) => setStep({ name: "password", email: step.email, code })} />;
    case "password":
      return (
        <PasswordStep
          email={step.email}
          code={step.code}
          onReset={() => setStep({ name: "done" })}
          onBack={() => setStep({ name: "code", email: step.email })}
        />
      );
    case "done":
      return <DoneStep />;
    default:
      return <RequestStep onRequested={(email) => setStep({ name: "code", email })} />;
  }
}

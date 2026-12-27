"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PasswordInput } from "@/components/auth/password-input";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { routes } from "@/config/app";
import { useSignIn } from "@/hooks/auth/use-sign-in";
import { isApiError } from "@/lib/api-error";
import { getErrorMessage } from "@/lib/api-messages";
import { emailSchema } from "@/lib/validation";
import type { MfaChallenge } from "@/types";

const schema = z.object({
  email: emailSchema,
  // Mesmos limites do SignInRequestValidator da API
  password: z
    .string()
    .min(1, "Enter your password.")
    .min(8, "Password must have at least 8 characters.")
    .max(255, "Password must have at most 255 characters."),
});

type SignInValues = z.infer<typeof schema>;

const INVALID_CREDENTIALS = "Invalid email or password.";
const NOT_VERIFIED = "Email not verified yet";

type SignInFormProps = {
  onChallenge: (challenge: MfaChallenge) => void;
  onEmailNotVerified: (email: string) => void;
};

function signInErrorMessage(error: unknown): string {
  if (isApiError(error, 400) && error.message === "User not Active") {
    return "This account is disabled. Contact support.";
  }
  // Mesma mensagem para e-mail inexistente e senha errada: não revela quem tem conta
  if (isApiError(error, 404) || isApiError(error, 400)) return INVALID_CREDENTIALS;
  return getErrorMessage(error);
}

export function SignInForm({ onChallenge, onEmailNotVerified }: SignInFormProps) {
  const signIn = useSignIn();
  const form = useForm<SignInValues>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });
  const { errors } = form.formState;

  function onSubmit(values: SignInValues) {
    signIn.mutate(values, {
      onSuccess: onChallenge,
      onError: (error) => {
        if (isApiError(error, 400) && error.message === NOT_VERIFIED) onEmailNotVerified(values.email);
      },
    });
  }

  const formError = signIn.error && !(isApiError(signIn.error, 400) && signIn.error.message === NOT_VERIFIED)
    ? signInErrorMessage(signIn.error)
    : null;

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <FormAlert message={formError} />
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...form.register("email")}
          />
          <FieldError id="email-error" errors={[errors.email]} />
        </Field>
        <Field data-invalid={!!errors.password}>
          <div className="flex items-center justify-between gap-2">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Link href={routes.forgotPassword} className="text-sm font-medium text-link underline underline-offset-4 hover:decoration-2">
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...form.register("password")}
          />
          <FieldError id="password-error" errors={[errors.password]} />
        </Field>
        <SubmitButton pending={signIn.isPending} pendingLabel="Signing in…">
          Sign in
        </SubmitButton>
      </FieldGroup>
    </form>
  );
}

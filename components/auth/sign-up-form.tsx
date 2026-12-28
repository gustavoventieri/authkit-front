"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { routes } from "@/config/app";
import { useSignUp } from "@/hooks/auth/use-sign-up";
import { isApiError } from "@/lib/api-error";
import { getErrorMessage } from "@/lib/api-messages";
import { MAX_PASSWORD_LENGTH } from "@/data/password-rules";
import { emailSchema, nameSchema, passwordSchema } from "@/lib/validation";

const schema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  });

export type SignUpValues = z.infer<typeof schema>;

type SignUpFormProps = {
  onSignedUp: (values: SignUpValues) => void;
  /** Ao voltar da verificação para corrigir o e-mail: mantém o que foi digitado e seleciona o e-mail. */
  initialValues?: SignUpValues;
};

export function SignUpForm({ onSignedUp, initialValues }: SignUpFormProps) {
  const signUp = useSignUp();
  const form = useForm<SignUpValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues ?? { name: "", email: "", password: "", confirmPassword: "" },
  });
  const editingEmail = !!initialValues;

  useEffect(() => {
    if (editingEmail) form.setFocus("email", { shouldSelect: true });
  }, [editingEmail, form]);
  const { errors } = form.formState;
  const passwordValue = useWatch({ control: form.control, name: "password" });

  function onSubmit(values: SignUpValues) {
    const { name, email, password } = values;
    signUp.mutate(
      { name, email, password },
      {
        onSuccess: () => onSignedUp(values),
        onError: (error) => {
          if (isApiError(error, 400) && error.message === "Email already registered") {
            form.setError("email", { message: "An account with this email already exists." }, { shouldFocus: true });
          }
        },
      },
    );
  }

  const formError =
    signUp.error && !form.formState.errors.email ? getErrorMessage(signUp.error) : null;

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <FormAlert message={formError} />
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Full name</FieldLabel>
          <Input
            id="name"
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            {...form.register("name")}
          />
          <FieldError id="name-error" errors={[errors.name]} />
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...form.register("email")}
          />
          <FieldError id="email-error" errors={[errors.email]}>
            {errors.email?.message === "An account with this email already exists." && (
              <>
                {errors.email.message}{" "}
                <Link href={routes.signIn} className="font-medium text-link underline underline-offset-4 hover:decoration-2">
                  Sign in
                </Link>
              </>
            )}
          </FieldError>
        </Field>
        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
            aria-invalid={!!errors.password}
            aria-describedby={`password-requirements${errors.password ? " password-error" : ""}`}
            {...form.register("password")}
          />
          <PasswordRequirements id="password-requirements" password={passwordValue} />
          <FieldError id="password-error" errors={[errors.password]} />
        </Field>
        <Field data-invalid={!!errors.confirmPassword}>
          <FieldLabel htmlFor="confirm-password">Confirm password</FieldLabel>
          <PasswordInput
            id="confirm-password"
            autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={errors.confirmPassword ? "confirm-password-error" : undefined}
            {...form.register("confirmPassword")}
          />
          <FieldError id="confirm-password-error" errors={[errors.confirmPassword]} />
        </Field>
        <SubmitButton pending={signUp.isPending} pendingLabel="Creating account…">
          Create account
        </SubmitButton>
      </FieldGroup>
    </form>
  );
}

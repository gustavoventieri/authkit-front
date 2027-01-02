"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { CircleCheck, LogOut, Sparkles } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { AsideCard, SectionWithAside } from "@/components/settings/section-aside";
import { SectionHeader } from "@/components/settings/section-placeholder";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { routes } from "@/config/app";
import { MAX_PASSWORD_LENGTH } from "@/data/password-rules";
import { useChangePassword } from "@/hooks/auth/use-password-reset";
import { clearFlowStorage } from "@/hooks/ui/use-persisted-step";
import { isApiError } from "@/lib/api-error";
import { getErrorMessage } from "@/lib/api-messages";
import { changePasswordSchema, type ChangePasswordValues } from "@/schemas/account";

const WRONG_CURRENT = "Current password is incorrect";
const SAME_PASSWORD = "New password must be different from the current one";

const DESCRIPTION = "Change your password. Every device, this one included, will need to sign in again.";

const PASSWORD_ASIDE = (
  <>
    <AsideCard icon={LogOut} title="What happens next">
      <ul className="flex list-disc flex-col gap-1.5 pl-4">
        <li>Every device is signed out, this one included.</li>
        <li>You sign in again with the new password.</li>
        <li>We email you that the password was changed.</li>
      </ul>
    </AsideCard>
    <AsideCard icon={Sparkles} title="A strong password">
      <ul className="flex list-disc flex-col gap-1.5 pl-4">
        <li>Longer is stronger: aim for 16 characters or more.</li>
        <li>A few unrelated words with a number and a symbol are easy to remember.</li>
        <li>Don&apos;t reuse a password from another service.</li>
      </ul>
    </AsideCard>
  </>
);

export function ChangePasswordForm() {
  const change = useChangePassword();
  const queryClient = useQueryClient();
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors } = form.formState;
  const newPassword = useWatch({ control: form.control, name: "newPassword" });

  function onSubmit({ currentPassword, newPassword: password }: ChangePasswordValues) {
    change.mutate(
      { currentPassword, newPassword: password },
      {
        // A API já encerrou todas as sessões e limpou os cookies: nada em memória continua valendo
        onSuccess: () => queryClient.clear(),
        onError: (error) => {
          if (isApiError(error, 400) && error.message === WRONG_CURRENT) {
            form.setError("currentPassword", { message: "This isn't your current password." }, { shouldFocus: true });
          } else if (isApiError(error, 400) && error.message === SAME_PASSWORD) {
            form.setError("newPassword", { message: "Choose a password different from the current one." }, { shouldFocus: true });
          }
        },
      },
    );
  }

  if (change.isSuccess) {
    return (
      <SectionWithAside aside={PASSWORD_ASIDE} width="narrow">
        <section className="flex max-w-xl flex-col gap-6">
          <SectionHeader title="Password" description={DESCRIPTION} />
          <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-6">
            <CircleCheck aria-hidden="true" className="size-8 text-success" />
            <div className="flex flex-col gap-1">
              <p className="font-medium">Password changed</p>
              <p className="text-sm text-muted-foreground">Every device was signed out. Sign in again with your new password.</p>
            </div>
            <Button
              onClick={() => {
                clearFlowStorage();
                // Carregamento completo: a sessão acabou e nenhuma tela guardada deve voltar
                window.location.replace(routes.signIn);
              }}
            >
              Sign in
            </Button>
          </div>
        </section>
      </SectionWithAside>
    );
  }

  const apiError =
    change.error && !form.formState.errors.currentPassword && !form.formState.errors.newPassword
      ? getErrorMessage(change.error)
      : null;

  return (
    <SectionWithAside aside={PASSWORD_ASIDE} width="narrow">
      <section className="flex max-w-xl flex-col gap-6">
        <SectionHeader title="Password" description={DESCRIPTION} />
        <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="rounded-xl border bg-card p-6">
          <FieldGroup>
            <FormAlert message={apiError} />
            <Field data-invalid={!!errors.currentPassword}>
              <FieldLabel htmlFor="current-password">Current password</FieldLabel>
              <PasswordInput
                id="current-password"
                autoComplete="current-password"
                aria-invalid={!!errors.currentPassword}
                aria-describedby={errors.currentPassword ? "current-password-error" : undefined}
                {...form.register("currentPassword")}
              />
              <FieldError id="current-password-error" errors={[errors.currentPassword]} />
            </Field>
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
            <SubmitButton pending={change.isPending} pendingLabel="Changing password…">
              Change password
            </SubmitButton>
          </FieldGroup>
        </form>
      </section>
    </SectionWithAside>
  );
}

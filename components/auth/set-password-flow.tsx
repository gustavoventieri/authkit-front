"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AuthCard } from "@/components/auth/auth-card";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { useFocusedAuthLayout } from "@/components/layout/auth-layout-context";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { routes } from "@/config/app";
import { MAX_PASSWORD_LENGTH } from "@/data/password-rules";
import { useAuth } from "@/hooks/auth/use-auth";
import { useLogout } from "@/hooks/auth/use-logout";
import { useChangePassword } from "@/hooks/auth/use-password-reset";
import { clearFlowStorage } from "@/hooks/ui/use-persisted-step";
import { isApiError } from "@/lib/api-error";
import { getErrorMessage } from "@/lib/api-messages";
import { changePasswordSchema, type ChangePasswordValues } from "@/schemas/account";

const WRONG_CURRENT = "Current password is incorrect";
const SAME_PASSWORD = "New password must be different from the current one";

/**
 * Primeiro acesso (ou senha redefinida por um admin): logo depois do MFA, a pessoa troca a senha temporária.
 * A API devolve uma sessão nova já sem a restrição, então ela segue direto para o hub.
 */
export function SetPasswordFlow() {
  useFocusedAuthLayout();
  const me = useAuth();
  const queryClient = useQueryClient();
  const change = useChangePassword();
  const logout = useLogout();
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors } = form.formState;
  const newPassword = useWatch({ control: form.control, name: "newPassword" });

  const ready = me.data?.mustChangePassword === true;

  useEffect(() => {
    // Sem sessão: login. Senha já trocada: não há nada a fazer aqui
    if (isApiError(me.error, 401)) window.location.replace(routes.signIn);
    else if (me.data && !me.data.mustChangePassword) window.location.replace(routes.home);
  }, [me.data, me.error]);

  function onSubmit({ currentPassword, newPassword: password }: ChangePasswordValues) {
    change.mutate(
      { currentPassword, newPassword: password },
      {
        onSuccess: () => {
          queryClient.clear();
          clearFlowStorage();
          // Carregamento completo: a área logada começa do zero com a sessão nova
          window.location.replace(routes.home);
        },
        onError: (error) => {
          if (isApiError(error, 400) && error.message === WRONG_CURRENT) {
            form.setError("currentPassword", { message: "This isn't the temporary password." }, { shouldFocus: true });
          } else if (isApiError(error, 400) && error.message === SAME_PASSWORD) {
            form.setError("newPassword", { message: "Choose a password different from the temporary one." }, { shouldFocus: true });
          }
        },
      },
    );
  }

  if (!ready) {
    return (
      <AuthCard title="Choose your password" description="Just a moment…">
        <output className="flex justify-center py-6" aria-live="polite">
          <Spinner className="size-6 text-muted-foreground" />
          <span className="sr-only">Loading…</span>
        </output>
      </AuthCard>
    );
  }

  const apiError = change.error && !errors.currentPassword && !errors.newPassword ? getErrorMessage(change.error) : null;

  return (
    <AuthCard
      title="Choose your password"
      description="Your account uses a temporary password from your administrator. Pick your own to continue."
      footer={
        <p>
          Not you?{" "}
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="font-medium text-link underline underline-offset-4 hover:decoration-2 disabled:opacity-50"
          >
            Sign out
          </button>
        </p>
      }
    >
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <FormAlert message={apiError} />
          <Field data-invalid={!!errors.currentPassword}>
            <FieldLabel htmlFor="temporary-password">Temporary password</FieldLabel>
            <PasswordInput
              id="temporary-password"
              autoComplete="current-password"
              aria-invalid={!!errors.currentPassword}
              aria-describedby="temporary-password-hint"
              {...form.register("currentPassword")}
            />
            <FieldDescription id="temporary-password-hint">The one you used to sign in.</FieldDescription>
            <FieldError errors={[errors.currentPassword]} />
          </Field>
          <Field data-invalid={!!errors.newPassword}>
            <FieldLabel htmlFor="new-password">New password</FieldLabel>
            <PasswordInput
              id="new-password"
              autoComplete="new-password"
              maxLength={MAX_PASSWORD_LENGTH}
              aria-invalid={!!errors.newPassword}
              aria-describedby="new-password-requirements"
              {...form.register("newPassword")}
            />
            <PasswordRequirements id="new-password-requirements" password={newPassword} />
            <FieldError errors={[errors.newPassword]} />
          </Field>
          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirm-password">Confirm new password</FieldLabel>
            <PasswordInput
              id="confirm-password"
              autoComplete="new-password"
              maxLength={MAX_PASSWORD_LENGTH}
              aria-invalid={!!errors.confirmPassword}
              {...form.register("confirmPassword")}
            />
            <FieldError errors={[errors.confirmPassword]} />
          </Field>
          <SubmitButton pending={change.isPending} pendingLabel="Saving…">
            Save and continue
          </SubmitButton>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}

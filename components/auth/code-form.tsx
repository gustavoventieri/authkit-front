"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { OTP_LABEL, OTP_MESSAGE, OtpField } from "@/components/auth/otp-field";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { otpSchema } from "@/lib/validation";

const schema = z.object({ code: otpSchema });

type CodeFormProps = {
  id: string;
  label: string;
  description?: ReactNode;
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  error?: string | null;
  onSubmit: (code: string) => void;
  children?: ReactNode;
};

/** Formulário de um código de 6 dígitos (e-mail ou app autenticador). */
export function CodeForm({ id, label, description, submitLabel, pendingLabel, pending, error, onSubmit, children }: CodeFormProps) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { code: "" } });
  const errorId = `${id}-error`;
  const descriptionId = `${id}-description`;

  return (
    <form noValidate onSubmit={form.handleSubmit(({ code }) => onSubmit(code))}>
      <FieldGroup>
        <FormAlert message={error} />
        <Controller
          control={form.control}
          name="code"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={id} className={OTP_LABEL}>
                {label}
              </FieldLabel>
              <OtpField
                id={id}
                value={field.value}
                onChange={field.onChange}
                invalid={fieldState.invalid}
                describedBy={[description ? descriptionId : "", fieldState.error ? errorId : ""].join(" ").trim() || undefined}
                disabled={pending}
                focusOnMount
              />
              {description && (
                <FieldDescription id={descriptionId} className={OTP_MESSAGE}>
                  {description}
                </FieldDescription>
              )}
              <FieldError id={errorId} errors={[fieldState.error]} className={OTP_MESSAGE} />
            </Field>
          )}
        />
        {/* Ações secundárias (código de recuperação, reenviar) ficam coladas ao botão principal */}
        <div className="flex flex-col gap-2">
          <SubmitButton pending={pending} pendingLabel={pendingLabel}>
            {submitLabel}
          </SubmitButton>
          {children}
        </div>
      </FieldGroup>
    </form>
  );
}

"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

export const OTP_LABEL = "justify-center self-center";
export const OTP_MESSAGE = "justify-center text-center";

type OtpFieldProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
};

/**
 * 6 dígitos em caixas separadas e centralizadas; autocomplete="one-time-code" deixa o celular sugerir o
 * código recebido. Use com OTP_LABEL/OTP_MESSAGE para centralizar o rótulo e o erro também.
 */
export function OtpField({ id, value, onChange, invalid, describedBy, disabled }: OtpFieldProps) {
  return (
    <InputOTP
      id={id}
      maxLength={6}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      value={value}
      onChange={onChange}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      disabled={disabled}
      containerClassName="justify-center"
    >
      {/* Sem o anel em volta do grupo: com as caixas separadas, o erro fica em cada caixa */}
      <InputOTPGroup className="gap-2 has-aria-invalid:ring-0 dark:has-aria-invalid:ring-0">
        {Array.from({ length: 6 }, (_, index) => (
          <InputOTPSlot key={index} index={index} aria-invalid={invalid} className="rounded-lg border" />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}

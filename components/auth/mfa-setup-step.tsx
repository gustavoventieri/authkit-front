"use client";

import { Copy } from "lucide-react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/auth-card";
import { CodeForm } from "@/components/auth/code-form";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { appConfig } from "@/config/app";
import { useConfirmTotpSetup, useSetupTotp } from "@/hooks/auth/use-mfa";
import { getErrorMessage } from "@/lib/api-messages";
import type { MfaChallenge } from "@/types";

async function copySecret(secret: string) {
  try {
    await navigator.clipboard.writeText(secret);
    toast.success("Setup key copied.");
  } catch {
    toast.error("Couldn't copy. Select the key and copy it manually.");
  }
}

type MfaSetupStepProps = {
  challenge: MfaChallenge;
  onCompleted: (recoveryCodes: string[]) => void;
};

export function MfaSetupStep({ challenge, onCompleted }: MfaSetupStepProps) {
  const setup = useSetupTotp();
  const confirm = useConfirmTotpSetup();
  const requested = useRef(false);

  // Sem código de e-mail exigido, o segredo é gerado na hora. O ref evita duas chamadas no
  // StrictMode, que gerariam dois segredos e invalidariam o primeiro QR code
  useEffect(() => {
    if (challenge.emailCodeRequired || requested.current) return;
    requested.current = true;
    setup.mutate({ mfaToken: challenge.mfaToken });
  }, [challenge, setup]);

  const totp = setup.data;

  if (!totp && challenge.emailCodeRequired) {
    return (
      <AuthCard
        focusTitle
        title="Confirm it's you"
        description="Two-factor authentication is required. Enter the 6-digit code we just sent to your email to set it up."
      >
        <CodeForm
          id="mfa-email-code"
          label="Email code"
          submitLabel="Continue"
          pendingLabel="Checking…"
          pending={setup.isPending}
          error={setup.error ? getErrorMessage(setup.error) : null}
          onSubmit={(emailCode) => setup.mutate({ mfaToken: challenge.mfaToken, emailCode })}
        />
      </AuthCard>
    );
  }

  if (!totp) {
    return (
      <AuthCard focusTitle title="Set up two-factor authentication">
        {setup.error ? (
          <FormAlert message={getErrorMessage(setup.error)} />
        ) : (
          <output className="flex justify-center py-8" aria-live="polite">
            <Spinner className="size-6 text-primary" />
            <span className="sr-only">Preparing your authenticator setup…</span>
          </output>
        )}
      </AuthCard>
    );
  }

  return (
    <AuthCard
      focusTitle
      title="Set up two-factor authentication"
      description="Scan the QR code with an authenticator app (Google Authenticator, Microsoft Authenticator, Authy…), then enter the 6-digit code it shows."
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-3">
          {/* oxlint-disable-next-line nextjs/no-img-element -- data URI gerado pela API, não passa pelo next/image */}
          <img
            src={totp.qrCode}
            alt={`QR code to add ${appConfig.name} to your authenticator app`}
            width={192}
            height={192}
            className="rounded-lg bg-white p-2"
          />
          <div className="flex w-full flex-col gap-1 text-center text-sm">
            <span className="text-muted-foreground">Can't scan it? Enter this key manually:</span>
            <div className="flex items-center justify-center gap-2">
              <code className="rounded bg-muted px-2 py-1 font-mono text-xs break-all select-all">{totp.secret}</code>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Copy setup key" onClick={() => copySecret(totp.secret)}>
                <Copy aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
        <CodeForm
          id="mfa-setup-code"
          label="Code from your app"
          submitLabel="Turn on two-factor authentication"
          pendingLabel="Confirming…"
          pending={confirm.isPending}
          error={confirm.error ? getErrorMessage(confirm.error) : null}
          onSubmit={(code) =>
            confirm.mutate({ mfaToken: challenge.mfaToken, code }, { onSuccess: (data) => onCompleted(data.recoveryCodes) })
          }
        />
      </div>
    </AuthCard>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { useFocusedAuthLayout } from "@/components/layout/auth-layout-context";
import { CodeForm } from "@/components/auth/code-form";
import { FormAlert } from "@/components/shared/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { appConfig } from "@/config/app";
import { useChallengeExpiry } from "@/hooks/auth/use-challenge-expiry";
import { useConfirmTotpSetup, useSetupTotp } from "@/hooks/auth/use-mfa";
import { getErrorMessage } from "@/lib/api-messages";
import type { MfaChallenge } from "@/types";

type MfaSetupStepProps = {
  challenge: MfaChallenge;
  onCompleted: (recoveryCodes: string[]) => void;
  /** O desafio deixou de valer: volta ao início do login. */
  onExpired: () => void;
};

const SETUP_DESCRIPTION =
  "Scan the QR code with an authenticator app (Google Authenticator, Microsoft Authenticator, Authy…), then enter the 6-digit code it shows to confirm.";

/** Duas colunas: QR code à esquerda e confirmação à direita, separados por uma linha (empilha no celular). */
function SetupColumns({ qr, confirm }: { qr: ReactNode; confirm: ReactNode }) {
  return (
    <div className="flex flex-col gap-8 md:grid md:grid-cols-[auto_1px_1fr] md:items-center md:gap-10">
      <div className="flex flex-col items-center gap-3">{qr}</div>
      <div aria-hidden="true" className="h-px w-full bg-border md:h-full md:w-px" />
      <div>{confirm}</div>
    </div>
  );
}

/** Mesmo formato da etapa pronta, para nada mudar de lugar quando o QR code chega. */
function SetupSkeleton() {
  return (
    <output aria-live="polite">
      <span className="sr-only">Preparing your authenticator setup…</span>
      <SetupColumns
        qr={
          <>
            <Skeleton className="size-52 rounded-lg" />
            <Skeleton className="h-4 w-40" />
          </>
        }
        confirm={
          <div className="flex flex-col gap-5">
            <div className="flex flex-col items-center gap-1.5">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-12 w-full sm:h-14" />
            </div>
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        }
      />
    </output>
  );
}

export function MfaSetupStep({ challenge, onCompleted, onExpired }: MfaSetupStepProps) {
  const setup = useSetupTotp();
  const confirm = useConfirmTotpSetup();
  useChallengeExpiry([setup.error, confirm.error], onExpired);
  const requested = useRef(false);

  // Sem código de e-mail exigido, o segredo é gerado na hora. O ref evita duas chamadas no
  // StrictMode, que gerariam dois segredos e invalidariam o primeiro QR code
  useEffect(() => {
    if (challenge.emailCodeRequired || requested.current) return;
    requested.current = true;
    setup.mutate({ mfaToken: challenge.mfaToken });
  }, [challenge, setup]);

  const totp = setup.data;
  // Largo enquanto mostra (ou prepara) o QR code; a etapa do código por e-mail fica no tamanho normal
  useFocusedAuthLayout({ wide: !!totp || !challenge.emailCodeRequired });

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
      <AuthCard focusTitle title="Set up two-factor authentication" description={setup.error ? undefined : SETUP_DESCRIPTION}>
        {setup.error ? <FormAlert message={getErrorMessage(setup.error)} /> : <SetupSkeleton />}
      </AuthCard>
    );
  }

  return (
    <AuthCard
      focusTitle
      title="Set up two-factor authentication"
      description={SETUP_DESCRIPTION}
    >
      <SetupColumns
        qr={
          <>
            {/* oxlint-disable-next-line nextjs/no-img-element -- data URI gerado pela API, não passa pelo next/image */}
            <img
              src={totp.qrCode}
              alt={`QR code to add ${appConfig.name} to your authenticator app`}
              width={208}
              height={208}
              className="rounded-lg bg-white p-2"
            />
            <p className="text-sm text-muted-foreground">Scan it with your authenticator app</p>
          </>
        }
        confirm={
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
        }
      />
    </AuthCard>
  );
}

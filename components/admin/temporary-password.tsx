"use client";

import { Check, Copy, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Senha temporária recém-gerada: aparece uma única vez, com botão de copiar. */
export function TemporaryPassword({ password, email }: { password: string; email: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sem permissão de área de transferência: o texto continua selecionável
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-2 pl-3">
        <code className="min-w-0 flex-1 font-mono text-base tracking-wide break-all select-all">{password}</code>
        <Button type="button" variant="outline" size="sm" onClick={copy} className="shrink-0">
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
        <span>
          Send it to <span className="font-medium text-foreground">{email}</span> privately. It won&apos;t be shown again.
          After setting up two-factor on the first sign-in, they&apos;ll be asked to choose their own password.
        </span>
      </p>
    </div>
  );
}

"use client";

import { Copy, Download } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/auth-card";
import { useFocusedAuthLayout } from "@/components/layout/auth-layout-context";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { appConfig } from "@/config/app";

export function RecoveryCodesStep({ codes, onContinue }: { codes: string[]; onContinue: () => void }) {
  useFocusedAuthLayout();
  const [saved, setSaved] = useState(false);
  const checkboxId = useId();
  const text = codes.join("\n");

  // Os códigos só existem nesta tela: avisa antes de um refresh ou de fechar a aba sem salvá-los
  useEffect(() => {
    if (saved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saved]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Recovery codes copied.");
    } catch {
      toast.error("Couldn't copy. Select the codes and copy them manually.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([`${text}\n`], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${appConfig.name.toLowerCase()}-recovery-codes.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AuthCard
      focusTitle
      title="Save your recovery codes"
      description="Each code works once. Use them to sign in if you lose access to your authenticator app. They won't be shown again."
    >
      <div className="flex flex-col gap-4">
        <ol className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-4 font-mono text-sm" aria-label="Recovery codes">
          {codes.map((code) => (
            <li key={code} className="select-all">
              {code}
            </li>
          ))}
        </ol>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" onClick={copy}>
            <Copy aria-hidden="true" />
            Copy
          </Button>
          <Button type="button" variant="outline" onClick={download}>
            <Download aria-hidden="true" />
            Download
          </Button>
        </div>
        <Field orientation="horizontal">
          <Checkbox id={checkboxId} checked={saved} onCheckedChange={(checked) => setSaved(checked === true)} />
          <FieldLabel htmlFor={checkboxId}>I saved my recovery codes in a safe place</FieldLabel>
        </Field>
        <Button type="button" className="w-full" disabled={!saved} onClick={onContinue}>
          Continue
        </Button>
      </div>
    </AuthCard>
  );
}

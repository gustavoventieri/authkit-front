"use client";

import { Trash2, type LucideIcon } from "lucide-react";
import { useId, useState, type ComponentProps } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type ConfirmDestructiveActionProps = {
  label: string;
  title: string;
  description: string;
  confirmLabel?: string;
  icon?: LucideIcon;
  size?: ComponentProps<typeof Button>["size"];
  /** Confirmação reforçada: o botão só libera depois de digitar essa frase (ações que afetam muita coisa). */
  confirmPhrase?: string;
  className?: string;
  /** Só o ícone no botão (o texto vira aria-label e dica ao passar o mouse). */
  iconOnly?: boolean;
  /** O diálogo fica aberto até a ação terminar; em caso de erro ele continua aberto. */
  onConfirm: () => Promise<unknown> | void;
};

/** Ação destrutiva: botão de contorno com ícone e confirmação antes de executar. */
export function ConfirmDestructiveAction({
  label,
  title,
  description,
  confirmLabel = label,
  icon: Icon = Trash2,
  size,
  confirmPhrase,
  className,
  iconOnly = false,
  onConfirm,
}: ConfirmDestructiveActionProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [typed, setTyped] = useState("");
  const inputId = useId();
  const locked = confirmPhrase !== undefined && typed.trim().toLowerCase() !== confirmPhrase.toLowerCase();

  async function confirm() {
    setPending(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        setTyped("");
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            variant="destructive"
            size={iconOnly ? "icon-sm" : size}
            className={className}
            aria-label={iconOnly ? label : undefined}
            title={iconOnly ? label : undefined}
          />
        }
      >
        <Icon aria-hidden="true" />
        {!iconOnly && label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {confirmPhrase && (
          <Field>
            <FieldLabel htmlFor={inputId} className="font-normal">
              <span>
                Type <strong className="font-semibold">{confirmPhrase}</strong> to confirm
              </span>
            </FieldLabel>
            <Input
              id={inputId}
              autoComplete="off"
              spellCheck={false}
              value={typed}
              disabled={pending}
              onChange={(event) => setTyped(event.target.value)}
            />
          </Field>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirm} disabled={pending || locked} aria-busy={pending}>
            {pending ? <Spinner aria-hidden="true" /> : <Icon aria-hidden="true" />}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

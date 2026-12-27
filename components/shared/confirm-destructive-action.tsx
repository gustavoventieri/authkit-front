"use client";

import { Trash2, type LucideIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";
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
import { Spinner } from "@/components/ui/spinner";

type ConfirmDestructiveActionProps = {
  label: string;
  title: string;
  description: string;
  confirmLabel?: string;
  icon?: LucideIcon;
  size?: ComponentProps<typeof Button>["size"];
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
  onConfirm,
}: ConfirmDestructiveActionProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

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
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger render={<Button variant="destructive" size={size} />}>
        <Icon aria-hidden="true" />
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirm} disabled={pending} aria-busy={pending}>
            {pending ? <Spinner aria-hidden="true" /> : <Icon aria-hidden="true" />}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

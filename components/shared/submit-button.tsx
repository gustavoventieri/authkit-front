import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type SubmitButtonProps = ComponentProps<typeof Button> & {
  pending: boolean;
  pendingLabel?: string;
};

/** Desabilitado enquanto envia: bloqueia o envio duplicado. */
export function SubmitButton({ pending, pendingLabel, children, disabled, ...props }: SubmitButtonProps) {
  return (
    <Button type="submit" className="w-full" disabled={pending || disabled} aria-busy={pending} {...props}>
      {pending && <Spinner aria-hidden="true" />}
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  );
}

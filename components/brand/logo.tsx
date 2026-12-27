import Link from "next/link";
import { appConfig, routes } from "@/config/app";
import { cn } from "@/lib/utils";

/** Espaço reservado para o logo (enquanto ele não existe): mantém o tamanho e o link para a home. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href={routes.home}
      aria-label={`${appConfig.name} home`}
      className={cn(
        "inline-flex h-10 w-32 shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        className,
      )}
    />
  );
}

import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { AuthBrandPanel } from "@/components/layout/auth-brand-panel";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  /** Formulário à esquerda e painel à direita (o cadastro usa para não ficar igual ao login). */
  reverse?: boolean;
  children: ReactNode;
};

/**
 * No desktop, painel e card ficam na mesma linha central da grade (1fr auto 1fr) e ficam alinhados.
 */
export function AuthShell({ reverse = false, children }: AuthShellProps) {
  const panelColumn = reverse ? "lg:col-start-2" : "lg:col-start-1";
  const formColumn = reverse ? "lg:col-start-1" : "lg:col-start-2";

  return (
    <div className="relative grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-[1fr_auto_1fr]">
      <div
        aria-hidden="true"
        className={cn("hidden bg-card lg:row-span-3 lg:row-start-1 lg:block", panelColumn, reverse ? "border-l" : "border-r")}
      />

      <header
        className={cn(
          "flex items-center justify-between px-4 pt-6 sm:px-8 lg:row-start-1 lg:items-start lg:self-start lg:px-10 lg:pt-10 xl:px-14",
          panelColumn,
        )}
      >
        <Logo className="relative" />
        <ThemeToggle className="lg:hidden" />
      </header>
      <ThemeToggle className="absolute top-6 right-6 hidden lg:inline-flex" />

      <AuthBrandPanel className={cn("relative hidden flex-col self-center px-10 lg:row-start-2 lg:flex xl:px-14", panelColumn)} />

      <main className={cn("flex justify-center px-4 pt-8 pb-10 sm:items-center sm:px-8 lg:row-start-2 lg:py-0", formColumn)}>
        <div className="w-full max-w-md lg:h-full">{children}</div>
      </main>
    </div>
  );
}

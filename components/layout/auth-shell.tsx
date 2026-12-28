import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { AuthBrandPanel } from "@/components/layout/auth-brand-panel";
import { AuthFooter } from "@/components/layout/auth-footer";
import { AuthPatternArcs } from "@/components/layout/auth-pattern-arcs";
import { ThemeToggle } from "@/components/shared/theme-toggle";

/**
 * No desktop, painel e card ficam centralizados na mesma linha da grade (1fr auto 1fr); o card tem a altura do próprio conteúdo.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative grid min-h-dvh grid-rows-[auto_1fr_auto] lg:grid-cols-2 lg:grid-rows-[1fr_auto_1fr]">
      <div aria-hidden="true" className="hidden border-r bg-card lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:block" />
      <AuthPatternArcs className="hidden size-full opacity-20 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:block dark:opacity-30" />

      <header className="flex items-center justify-between px-4 pt-6 sm:px-8 lg:col-start-1 lg:row-start-1 lg:items-start lg:self-start lg:px-10 lg:pt-10 xl:px-14">
        <Logo className="relative" />
        <ThemeToggle className="lg:hidden" />
      </header>
      {/* Sobre o padrão do fundo: card translúcido com desfoque para o botão não sumir */}
      <ThemeToggle className="absolute top-6 right-6 hidden border-border bg-card/70 shadow-sm backdrop-blur-md hover:bg-card lg:inline-flex dark:hover:bg-card" />

      <AuthBrandPanel className="relative hidden flex-col self-center px-10 lg:col-start-1 lg:row-start-2 lg:flex xl:px-14" />

      <main className="relative flex justify-center px-4 pt-8 pb-10 sm:items-center sm:px-8 lg:col-start-2 lg:row-start-2 lg:py-0">
        <div className="w-full max-w-[30rem]">{children}</div>
      </main>

      <AuthFooter className="relative px-4 pb-6 text-center sm:px-8 lg:col-start-1 lg:row-start-3 lg:self-end lg:px-10 lg:pb-8 lg:text-left xl:px-14" />
    </div>
  );
}

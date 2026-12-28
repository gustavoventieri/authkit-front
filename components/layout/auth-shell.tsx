"use client";

import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { AuthBrandPanel } from "@/components/layout/auth-brand-panel";
import { AuthFooter } from "@/components/layout/auth-footer";
import { AuthLayoutProvider, useAuthLayoutFocused, useAuthLayoutWide } from "@/components/layout/auth-layout-context";
import { AuthPatternArcs } from "@/components/layout/auth-pattern-arcs";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

const floatingToggle = "border-border bg-card/70 shadow-sm backdrop-blur-md hover:bg-card dark:hover:bg-card";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <AuthLayoutProvider>
      <AuthFrame>{children}</AuthFrame>
    </AuthLayoutProvider>
  );
}

/**
 * Padrão: painel com textos à esquerda e card à direita, centralizados na mesma linha da grade (1fr auto 1fr).
 * No celular/tablet o painel some, o padrão fica atrás de tudo e o card centralizado nos dois eixos.
 * Focado (etapas de MFA): padrão na tela inteira, só o logo e o card no centro.
 * Os elementos são sempre os mesmos e só as classes mudam: trocar a árvore remontaria o formulário e
 * perderia a etapa em que o usuário está.
 */
function AuthFrame({ children }: { children: ReactNode }) {
  const focused = useAuthLayoutFocused();
  const wide = useAuthLayoutWide();

  return (
    <div
      data-auth-frame
      className={cn(
        "relative grid min-h-dvh",
        focused ? "grid-rows-[auto_1fr]" : "grid-rows-[auto_1fr_auto] lg:grid-cols-2 lg:grid-rows-[1fr_auto_1fr]",
      )}
    >
      <div
        aria-hidden="true"
        className={cn("hidden border-r bg-card", !focused && "lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:block")}
      />
      <AuthPatternArcs
        className={cn(
          "pointer-events-none size-full opacity-20 dark:opacity-30",
          // Celular/tablet: atrás da página inteira; desktop: só na coluna da direita
          focused ? "absolute inset-0" : "absolute inset-0 lg:static lg:col-start-2 lg:row-span-3 lg:row-start-1",
        )}
      />

      <header
        className={cn(
          "relative flex items-center justify-between px-4 pt-6 sm:px-8 lg:items-start lg:self-start lg:px-10 lg:pt-10 xl:px-14",
          !focused && "lg:col-start-1 lg:row-start-1",
        )}
      >
        <Logo className="relative" />
        <ThemeToggle className={cn("lg:hidden", floatingToggle)} />
      </header>
      {/* Sobre o padrão do fundo: card translúcido com desfoque para o botão não sumir */}
      <ThemeToggle className={cn("absolute top-6 right-6 hidden lg:inline-flex", floatingToggle)} />

      <AuthBrandPanel
        className={cn("relative hidden flex-col self-center px-10 xl:px-14", !focused && "lg:col-start-1 lg:row-start-2 lg:flex")}
      />

      <main
        className={cn(
          "relative flex items-center justify-center px-4 py-8 sm:px-8",
          !focused && "lg:col-start-2 lg:row-start-2 lg:py-0",
        )}
      >
        <div className={cn("w-full", focused && wide ? "max-w-3xl" : "max-w-[30rem]")}>{children}</div>
      </main>

      <AuthFooter
        className={cn(
          "relative px-4 pb-6 text-center sm:px-8 lg:px-10 lg:pb-8 lg:text-left xl:px-14",
          focused ? "hidden" : "lg:col-start-1 lg:row-start-3 lg:self-end",
        )}
      />
    </div>
  );
}

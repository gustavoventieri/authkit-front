"use client";

import { LogOut } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { SigningOutOverlay } from "@/components/layout/signing-out-overlay";
import { Spinner } from "@/components/ui/spinner";
import { useLogout } from "@/hooks/auth/use-logout";
import { useCurrentUser } from "@/providers/auth-provider";

export function AppHeader() {
  const { user } = useCurrentUser();
  const logout = useLogout();

  return (
    // Sem fundo próprio (mesma cor da página) e na largura toda: logo na ponta esquerda, ações na direita,
    // com as mesmas margens das telas de login para o logo não mudar de lugar entre as páginas
    <header className="border-b border-border/60">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-8 lg:px-10 xl:px-14">
        <Logo />
        {/* Ações da conta; a engrenagem da administração (só ADMIN) entra neste grupo */}
        <nav aria-label="Account" className="flex items-center gap-2">
          <ThemeToggle />
          <span className="hidden text-sm text-muted-foreground sm:inline">{user.name}</span>
          <Button variant="outline" size="sm" onClick={() => logout.mutate()} disabled={logout.isPending} aria-busy={logout.isPending}>
            {logout.isPending ? <Spinner aria-hidden="true" /> : <LogOut aria-hidden="true" />}
            Sign out
          </Button>
        </nav>
      </div>
      {/* Continua na tela depois do sucesso, até a página de login carregar */}
      {(logout.isPending || logout.isSuccess) && <SigningOutOverlay />}
    </header>
  );
}

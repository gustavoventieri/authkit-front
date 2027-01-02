"use client";

import { LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/app";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/providers/auth-provider";
import { SigningOutOverlay } from "@/components/layout/signing-out-overlay";
import { Spinner } from "@/components/ui/spinner";
import { useLogout } from "@/hooks/auth/use-logout";

export function AppHeader() {
  const logout = useLogout();
  const { isAdmin } = useCurrentUser();
  const pathname = usePathname();
  const inAdmin = pathname === routes.admin || pathname.startsWith(`${routes.admin}/`);

  return (
    // Sem fundo próprio (mesma cor da página) e na largura toda: logo na ponta esquerda, ações na direita,
    // com as mesmas margens das telas de login para o logo não mudar de lugar entre as páginas
    <header className="border-b border-border/60">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-8 lg:px-10 xl:px-14">
        <Logo />
        {/* Ações da conta; a engrenagem (administração) só aparece para ADMIN */}
        <nav aria-label="Account" className="flex items-center gap-2">
          {isAdmin && (
            <Link
              href={routes.admin}
              aria-label="Administration"
              title="Administration"
              aria-current={inAdmin ? "page" : undefined}
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "text-link hover:text-link",
                inAdmin && "bg-muted",
              )}
            >
              <Settings aria-hidden="true" />
            </Link>
          )}
          <ThemeToggle />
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

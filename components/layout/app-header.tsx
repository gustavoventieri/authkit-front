"use client";

import { Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { PAGE_GUTTER } from "@/components/layout/page-gutter";
import { UserMenu } from "@/components/layout/user-menu";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/app";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const pathname = usePathname();
  const inSettings = pathname === routes.settings || pathname.startsWith(`${routes.settings}/`);

  return (
    // Sem fundo próprio (mesma cor da página) e na largura toda: logo na ponta esquerda, ações na direita,
    // com as mesmas margens das telas de login para o logo não mudar de lugar entre as páginas
    <header className="border-b border-border/60">
      <div className={cn("flex h-16 w-full items-center justify-between gap-4", PAGE_GUTTER)}>
        <Logo />
        {/* Configurações (conta para todos; administração só para ADMIN), tema e menu do usuário */}
        <nav aria-label="Account" className="flex items-center gap-2">
          <Link
            href={routes.settings}
            aria-label="Settings"
            title="Settings"
            aria-current={inSettings ? "page" : undefined}
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-link hover:text-link", inSettings && "bg-muted")}
          >
            <Settings aria-hidden="true" />
          </Link>
          <ThemeToggle />
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}

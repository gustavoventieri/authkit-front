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
    <header className="border-b bg-card">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <span className="hidden text-sm text-muted-foreground sm:inline">{user.name}</span>
          <Button variant="outline" size="sm" onClick={() => logout.mutate()} disabled={logout.isPending} aria-busy={logout.isPending}>
            {logout.isPending ? <Spinner aria-hidden="true" /> : <LogOut aria-hidden="true" />}
            Sign out
          </Button>
        </div>
      </div>
      {/* Continua na tela depois do sucesso, até a página de login carregar */}
      {(logout.isPending || logout.isSuccess) && <SigningOutOverlay />}
    </header>
  );
}

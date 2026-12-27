"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useEffect, type ReactNode } from "react";
import { roles, routes, type Role } from "@/config/app";
import { useAuth } from "@/hooks/auth/use-auth";
import { isApiError } from "@/lib/api-error";
import type { CurrentUser } from "@/types";
import { Spinner } from "@/components/ui/spinner";

type AuthContextValue = {
  user: CurrentUser;
  isAdmin: boolean;
  hasRole: (...allowed: Role[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Carrega o usuário da área logada. Esconder itens por role é só conveniência de interface:
 * quem autoriza de verdade é a API em cada requisição.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, error } = useAuth();

  useEffect(() => {
    if (isApiError(error, 401)) router.replace(routes.signIn);
  }, [error, router]);

  if (error && !isApiError(error, 401)) {
    throw error;
  }

  if (!user) {
    return (
      <output className="flex min-h-dvh items-center justify-center" aria-live="polite">
        <Spinner className="size-6 text-primary" />
        <span className="sr-only">Loading your account…</span>
      </output>
    );
  }

  const value: AuthContextValue = {
    user,
    isAdmin: user.role === roles.admin,
    hasRole: (...allowed) => allowed.includes(user.role),
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useCurrentUser() {
  const context = use(AuthContext);
  if (!context) throw new Error("useCurrentUser must be used inside AuthProvider");
  return context;
}

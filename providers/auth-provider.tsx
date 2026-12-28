"use client";

import { createContext, use, useEffect, type ReactNode } from "react";
import { roles, routes, type Role } from "@/config/app";
import { useAuth } from "@/hooks/auth/use-auth";
import { isApiError } from "@/lib/api-error";
import type { CurrentUser } from "@/types";
import { AppSkeleton } from "@/components/layout/app-skeleton";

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
  const { data: user, error } = useAuth();

  useEffect(() => {
    // Carregamento completo pelo mesmo motivo do logout: não reaproveitar telas guardadas com estado
    if (isApiError(error, 401)) window.location.replace(routes.signIn);
  }, [error]);

  if (error && !isApiError(error, 401)) {
    throw error;
  }

  if (!user) {
    return <AppSkeleton />;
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

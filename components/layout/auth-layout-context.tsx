"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { routes } from "@/config/app";

/** Rotas sem o painel da esquerda desde o primeiro passo: ele só aparece nos formulários de sign in e sign up. */
const FOCUSED_ROUTES: readonly string[] = [routes.forgotPassword];

type AuthLayoutContextValue = { focused: boolean; setFocusCount: (update: (count: number) => number) => void };

const AuthLayoutContext = createContext<AuthLayoutContextValue | null>(null);

export function AuthLayoutProvider({ children }: { children: ReactNode }) {
  // Contador (não booleano): na troca entre duas etapas focadas, a que sai e a que entra se anulam
  const [focusCount, setFocusCount] = useState(0);
  return <AuthLayoutContext value={{ focused: focusCount > 0, setFocusCount }}>{children}</AuthLayoutContext>;
}

export function useAuthLayoutFocused() {
  const pathname = usePathname();
  return (use(AuthLayoutContext)?.focused ?? false) || FOCUSED_ROUTES.includes(pathname);
}

/** Enquanto a etapa estiver na tela, o layout mostra só o logo e o card sobre o padrão (sem o painel). */
export function useFocusedAuthLayout() {
  const setFocusCount = use(AuthLayoutContext)?.setFocusCount;
  useEffect(() => {
    if (!setFocusCount) return;
    setFocusCount((count) => count + 1);
    return () => setFocusCount((count) => count - 1);
  }, [setFocusCount]);
}

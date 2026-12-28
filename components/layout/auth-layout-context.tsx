"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { routes } from "@/config/app";

/** Rotas sem o painel da esquerda desde o primeiro passo: ele só aparece nos formulários de sign in e sign up. */
const FOCUSED_ROUTES: readonly string[] = [routes.forgotPassword];

type Counter = (update: (count: number) => number) => void;

type AuthLayoutContextValue = { focused: boolean; wide: boolean; setFocusCount: Counter; setWideCount: Counter };

const AuthLayoutContext = createContext<AuthLayoutContextValue | null>(null);

export function AuthLayoutProvider({ children }: { children: ReactNode }) {
  // Contador (não booleano): na troca entre duas etapas focadas, a que sai e a que entra se anulam
  const [focusCount, setFocusCount] = useState(0);
  const [wideCount, setWideCount] = useState(0);
  return (
    <AuthLayoutContext value={{ focused: focusCount > 0, wide: wideCount > 0, setFocusCount, setWideCount }}>
      {children}
    </AuthLayoutContext>
  );
}

export function useAuthLayoutFocused() {
  const pathname = usePathname();
  return (use(AuthLayoutContext)?.focused ?? false) || FOCUSED_ROUTES.includes(pathname);
}

export function useAuthLayoutWide() {
  return use(AuthLayoutContext)?.wide ?? false;
}

/**
 * Enquanto a etapa estiver na tela, o layout mostra só o logo e o card sobre o padrão (sem o painel).
 * wide: card mais largo, para etapas com duas colunas.
 */
export function useFocusedAuthLayout({ wide = false }: { wide?: boolean } = {}) {
  const context = use(AuthLayoutContext);
  const setFocusCount = context?.setFocusCount;
  const setWideCount = context?.setWideCount;

  useEffect(() => {
    if (!setFocusCount) return;
    setFocusCount((count) => count + 1);
    return () => setFocusCount((count) => count - 1);
  }, [setFocusCount]);

  useEffect(() => {
    if (!wide || !setWideCount) return;
    setWideCount((count) => count + 1);
    return () => setWideCount((count) => count - 1);
  }, [wide, setWideCount]);
}

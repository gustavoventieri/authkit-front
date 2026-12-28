"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";

type AuthLayoutContextValue = { focused: boolean; setFocusCount: (update: (count: number) => number) => void };

const AuthLayoutContext = createContext<AuthLayoutContextValue | null>(null);

export function AuthLayoutProvider({ children }: { children: ReactNode }) {
  // Contador (não booleano): na troca entre duas etapas focadas, a que sai e a que entra se anulam
  const [focusCount, setFocusCount] = useState(0);
  return <AuthLayoutContext value={{ focused: focusCount > 0, setFocusCount }}>{children}</AuthLayoutContext>;
}

export function useAuthLayoutFocused() {
  return use(AuthLayoutContext)?.focused ?? false;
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

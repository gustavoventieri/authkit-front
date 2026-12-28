"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { FLOW_STORAGE_KEYS } from "@/config/app";


type PersistedStepOptions<S> = {
  /** O que guardar de cada etapa (sem senhas nem segredos); null não guarda nada. */
  toStored: (step: S) => S | null;
  /** Etapa guardada ainda serve? (ex.: desafio de MFA expirado não serve). */
  isValid?: (step: S) => boolean;
};

function readRaw(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

// O sessionStorage desta aba só muda pelo próprio fluxo, que já guarda a etapa em memória
const subscribe = () => () => {};

function write(key: string, value: unknown) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem sessionStorage (aba privada, bloqueado): o fluxo só não sobrevive ao refresh
  }
}

export function clearFlowStorage() {
  Object.values(FLOW_STORAGE_KEYS).forEach((key) => write(key, null));
}

/**
 * useState da etapa de um fluxo de várias telas que sobrevive ao refresh da aba (sessionStorage:
 * some ao fechar a aba). No servidor e na hidratação vale a etapa inicial; logo depois, ainda antes
 * da pintura, o React troca para a etapa guardada.
 */
export function usePersistedStep<S extends { name: string }>(key: string, initial: S, options: PersistedStepOptions<S>) {
  const { toStored, isValid } = options;
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), () => null);
  const [current, setCurrent] = useState<S | null>(null);

  const restored = useMemo(() => {
    if (!raw) return null;
    try {
      const stored = JSON.parse(raw) as S;
      if (typeof stored?.name !== "string" || (isValid && !isValid(stored))) return null;
      return stored;
    } catch {
      return null;
    }
  }, [raw, isValid]);

  // A etapa restaurada já está na tela: mostra o card de novo (ver o script do layout de autenticação)
  useEffect(() => {
    const frame = requestAnimationFrame(() => document.documentElement.removeAttribute("data-restoring"));
    return () => cancelAnimationFrame(frame);
  }, []);

  const setStep = useCallback(
    (next: S) => {
      write(key, toStored(next));
      setCurrent(next);
    },
    [key, toStored],
  );

  return [current ?? restored ?? initial, setStep] as const;
}

/** Desafio de MFA ainda dentro da validade? */
export function challengeIsValid(challenge: { expiresAt: string }) {
  return new Date(challenge.expiresAt).getTime() > Date.now();
}

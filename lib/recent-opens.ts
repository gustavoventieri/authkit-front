"use client";

import { useSyncExternalStore } from "react";

/**
 * Quando cada plataforma foi aberta por último, só neste navegador (localStorage).
 * É uma conveniência: se o armazenamento estiver bloqueado, nada quebra e o hub só não mostra a data.
 */
const KEY = "olimpo:last-opened";

function read(): Record<string, number> {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return value && typeof value === "object" ? (value as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function getLastOpened(linkId: number): number | null {
  const value = read()[String(linkId)];
  return typeof value === "number" ? value : null;
}

const CHANGE_EVENT = "olimpo:last-opened-change";

export function markOpened(linkId: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [String(linkId)]: Date.now() }));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Armazenamento bloqueado (aba anônima, política do navegador): segue sem guardar
  }
}

function subscribe(onChange: () => void) {
  // "storage" cobre outras abas; o evento próprio cobre esta
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Última abertura da plataforma; null no servidor e quando nunca foi aberta daqui. */
export function useLastOpened(linkId: number): number | null {
  return useSyncExternalStore(
    subscribe,
    () => getLastOpened(linkId),
    () => null,
  );
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** "2 hours ago", "yesterday", "just now". */
export function timeAgo(timestamp: number, now = Date.now()): string {
  const seconds = Math.round((timestamp - now) / 1000);
  for (const [unit, size] of STEPS) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

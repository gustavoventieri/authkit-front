"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};

/** Botão de tema: o tema novo se espalha em círculo a partir dele, e o sol/a lua giram na troca. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // O tema só é conhecido no navegador: no servidor o rótulo fica neutro (evita erro de hidratação)
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  const isDark = isClient && resolvedTheme === "dark";

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    // O next-themes aplica a classe num efeito; a View Transition precisa do DOM já no tema novo
    const apply = () => {
      flushSync(() => setTheme(next));
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
    };

    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }

    const transition = document.startViewTransition(apply);
    transition.ready.then(() => {
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("relative overflow-hidden text-link hover:text-link", className)}
      onClick={toggle}
      title={isClient ? (isDark ? "Light theme" : "Dark theme") : "Toggle theme"}
      aria-label={isClient ? (isDark ? "Switch to light theme" : "Switch to dark theme") : "Toggle theme"}
    >
      <Sun
        aria-hidden="true"
        className="theme-anim absolute size-4 scale-100 rotate-0 opacity-100 dark:scale-0 dark:-rotate-180 dark:opacity-0"
      />
      <Moon
        aria-hidden="true"
        className="theme-anim absolute size-4 scale-0 rotate-180 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100"
      />
    </Button>
  );
}

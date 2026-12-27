"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  function toggle() {
    const next = resolvedTheme === "dark" ? "light" : "dark";

    // A View Transition precisa do DOM já no tema novo quando o callback termina; o next-themes só
    // aplica a classe num efeito, então ela é aplicada aqui também
    const apply = () => {
      flushSync(() => setTheme(next));
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduceMotion) {
      apply();
      return;
    }
    document.startViewTransition(apply);
  }

  return (
    <Button type="button" variant="ghost" size="icon" className={className} aria-label="Toggle dark mode" onClick={toggle}>
      <span className="flex [view-transition-name:theme-toggle-icon]">
        <Sun className="size-5 dark:hidden" aria-hidden="true" />
        <Moon className="hidden size-5 dark:block" aria-hidden="true" />
      </span>
    </Button>
  );
}

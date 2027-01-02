"use client";

import { ArrowUpRight, LayoutGrid, RotateCw } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { HubSkeleton } from "@/components/hub/hub-skeleton";
import { FormAlert } from "@/components/shared/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { useHub } from "@/hooks/hub/use-hub";
import { getErrorMessage } from "@/lib/api-messages";
import { initials, openInNewTab, safeUrl } from "@/lib/links";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/providers/auth-provider";
import type { HubLink } from "@/types";

function greeting(name: string) {
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return `${part}, ${name.split(" ")[0]}`;
}

/**
 * Tela inicial no estilo de console: uma fileira de blocos, um por plataforma, percorrida com as setas.
 * O bloco selecionado cresce e o destaque abaixo troca para ele; Enter (ou o botão) abre em outra aba.
 */
export function PlatformHub() {
  const { user } = useCurrentUser();
  const hub = useHub();

  return (
    <div className="flex flex-col gap-10">
      <p className="text-sm text-muted-foreground">{greeting(user.name)}</p>
      {hub.isPending ? (
        <HubSkeleton />
      ) : hub.error ? (
        <div className="flex max-w-md flex-col items-start gap-4">
          <FormAlert message={getErrorMessage(hub.error)} />
          <Button variant="outline" onClick={() => hub.refetch()} disabled={hub.isFetching}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : hub.data.length === 0 ? (
        <EmptyHub />
      ) : (
        <PlatformCarousel links={hub.data} />
      )}
    </div>
  );
}

function EmptyHub() {
  return (
    <div className="flex max-w-md flex-col gap-3">
      <span className="flex size-12 items-center justify-center rounded-xl bg-muted text-link">
        <LayoutGrid aria-hidden="true" className="size-6" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">No platforms yet</h1>
      <p className="text-muted-foreground">When an administrator gives you access to a platform, it will show up here.</p>
    </div>
  );
}

function PlatformCarousel({ links }: { links: HubLink[] }) {
  const [selected, setSelected] = useState(0);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const current = links[Math.min(selected, links.length - 1)];
  const url = safeUrl(current.url);

  // Já entra com o primeiro bloco focado: as setas funcionam sem clicar antes
  useEffect(() => {
    tiles.current[0]?.focus({ preventScroll: true });
  }, []);

  function select(index: number) {
    const next = (index + links.length) % links.length;
    setSelected(next);
    const tile = tiles.current[next];
    tile?.focus({ preventScroll: true });
    tile?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, number> = { ArrowRight: selected + 1, ArrowLeft: selected - 1, Home: 0, End: links.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key]);
    } else if (event.key === "Enter" && url) {
      event.preventDefault();
      openInNewTab(url);
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <ul
        aria-label="Platforms"
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-4 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {links.map((link, index) => {
          const active = index === selected;
          return (
            <li key={link.id} className="snap-center">
              <button
                ref={(element) => {
                  tiles.current[index] = element;
                }}
                type="button"
                tabIndex={active ? 0 : -1}
                aria-current={active}
                aria-label={link.name}
                onKeyDown={onKeyDown}
                onClick={() => select(index)}
                onDoubleClick={() => {
                  const target = safeUrl(link.url);
                  if (target) openInNewTab(target);
                }}
                className="group flex w-28 flex-col items-center gap-3 rounded-2xl outline-none sm:w-32"
              >
                <span
                  className={cn(
                    "flex size-24 items-center justify-center rounded-2xl border text-2xl font-semibold tracking-tight transition-all duration-300 sm:size-28 motion-reduce:transition-none",
                    active
                      ? "scale-110 border-link bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                      : "border-border bg-card text-muted-foreground group-hover:border-link/50 group-hover:text-foreground",
                    "group-focus-visible:ring-3 group-focus-visible:ring-ring/50",
                  )}
                >
                  {initials(link.name)}
                </span>
                <span
                  className={cn(
                    "max-w-full truncate text-sm transition-colors",
                    active ? "font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  {link.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* key: cada troca de plataforma reinicia a animação de entrada do destaque */}
      <section
        key={current.id}
        aria-live="polite"
        className="flex max-w-2xl flex-col gap-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300"
      >
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{current.name}</h1>
        {url && <p className="text-sm text-muted-foreground">{url.host}</p>}
        {current.description && <p className="leading-relaxed text-muted-foreground">{current.description}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {url ? (
            <a href={url.href} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "lg" })}>
              Open {current.name}
              <ArrowUpRight aria-hidden="true" />
            </a>
          ) : (
            <p className="text-sm text-muted-foreground">This platform has no valid address. Ask an administrator to fix it.</p>
          )}
          <p className="hidden text-xs text-muted-foreground sm:block">
            <Kbd>←</Kbd> <Kbd>→</Kbd> to browse · <Kbd>Enter</Kbd> to open
          </p>
        </div>
      </section>
    </div>
  );
}

function Kbd({ children }: { children: string }) {
  return <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[0.7rem] text-foreground">{children}</kbd>;
}

"use client";

import { ArrowUpRight, Clock, Globe, LayoutGrid, Plus, RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { HubSkeleton } from "@/components/hub/hub-skeleton";
import { FormAlert } from "@/components/shared/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/app";
import { useHub } from "@/hooks/hub/use-hub";
import { getErrorMessage } from "@/lib/api-messages";
import { initials, openInNewTab, safeUrl } from "@/lib/links";
import { markOpened, timeAgo, useLastOpened } from "@/lib/recent-opens";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/providers/auth-provider";
import type { HubLink } from "@/types";

/**
 * Tela inicial no estilo de console: as plataformas numa coluna (desktop) ou fileira (celular), percorridas
 * com as setas. A selecionada ganha destaque e o painel ao lado troca para ela; Enter (ou o botão) abre em outra aba.
 */
export function PlatformHub() {
  const hub = useHub();

  return (
    <>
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
        <EmptyHub onRefresh={() => hub.refetch()} refreshing={hub.isFetching} />
      ) : (
        <PlatformCarousel links={hub.data} />
      )}
    </>
  );
}

/**
 * Hub sem plataformas, no mesmo formato do hub cheio: a coluna com blocos vazios tracejados e a mensagem
 * no lugar do destaque. O admin já vai direto para Links; os outros podem verificar de novo.
 */
function EmptyHub({ onRefresh, refreshing }: { onRefresh: () => void; refreshing: boolean }) {
  const { isAdmin } = useCurrentUser();

  return (
    <div className="flex flex-col gap-8 lg:grid lg:h-[calc(100dvh-8.5rem)] lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12">
      <ul aria-hidden="true" className="flex gap-4 overflow-hidden py-3 lg:flex-col lg:gap-1.5 lg:py-1">
        {[1, 0.7, 0.45, 0.25].map((opacity) => (
          <li key={opacity} style={{ opacity }} className="flex shrink-0 flex-col items-center gap-3 lg:flex-row lg:gap-4 lg:p-2">
            <span className="size-24 rounded-2xl border-2 border-dashed border-border sm:size-28 lg:size-14 lg:rounded-xl" />
            <span className="flex flex-col gap-1.5">
              <span className="h-3 w-16 rounded-full bg-muted lg:w-28" />
              <span className="hidden h-2.5 w-20 rounded-full bg-muted/70 lg:block" />
            </span>
          </li>
        ))}
      </ul>

      <section className="flex max-w-xl flex-col gap-3 lg:self-end lg:pb-4">
        <span className="flex size-12 items-center justify-center rounded-xl bg-muted text-link">
          <LayoutGrid aria-hidden="true" className="size-6" />
        </span>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">No platforms yet</h1>
        <p className="leading-relaxed text-muted-foreground">
          {isAdmin
            ? "Add the platforms your team uses and choose who sees each one. They'll show up here."
            : "When an administrator gives you access to a platform, it will show up here."}
        </p>
        <div className="mt-2">
          {isAdmin ? (
            <Link href={routes.settingsLinks} className={buttonVariants({ size: "lg" })}>
              <Plus aria-hidden="true" />
              Add a platform
            </Link>
          ) : (
            <Button variant="outline" size="lg" onClick={onRefresh} disabled={refreshing}>
              <RotateCw aria-hidden="true" className={cn(refreshing && "animate-spin")} />
              Check again
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}

/**
 * Desktop (lg+): coluna vertical de plataformas à esquerda (↑/↓) e o destaque grande à direita.
 * Celular/tablet: fileira horizontal (←/→) com o destaque embaixo. As quatro setas funcionam nos dois.
 */
function PlatformCarousel({ links }: { links: HubLink[] }) {
  const [selected, setSelected] = useState(0);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const current = links[Math.min(selected, links.length - 1)];
  const url = safeUrl(current.url);

  // Já entra com a primeira plataforma focada: as setas funcionam sem clicar antes
  useEffect(() => {
    tiles.current[0]?.focus({ preventScroll: true });
  }, []);

  /** wrap: passa do último para o primeiro (e vice-versa). Desligado com a tecla segurada, para não dar voltas sem fim. */
  function select(index: number, wrap = true) {
    const next = wrap ? (index + links.length) % links.length : Math.min(Math.max(index, 0), links.length - 1);
    setSelected(next);
    const tile = tiles.current[next];
    tile?.focus({ preventScroll: true });
    tile?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, number> = {
      ArrowDown: selected + 1,
      ArrowRight: selected + 1,
      ArrowUp: selected - 1,
      ArrowLeft: selected - 1,
      Home: 0,
      End: links.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key], !event.repeat);
    } else if (event.key === "Enter" && url) {
      event.preventDefault();
      markOpened(current.id);
      openInNewTab(url);
    }
  }

  return (
    <div className="flex flex-col gap-6 lg:grid lg:h-[calc(100dvh-8.5rem)] lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12">
      <ul
        aria-label="Platforms"
        className={cn(
          "-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden",
          // Coluna no desktop: rola na vertical dentro da altura da tela. A rolagem corta o que passa da borda,
          // então o p-1.5 dá espaço ao anel de foco, o scroll-py-1.5 faz a rolagem parar antes da borda (primeiro e
          // último item) e o -mx-1.5 mantém o alinhamento com o logo
          "lg:-mx-1.5 lg:max-h-full lg:snap-y lg:scroll-py-1.5 lg:flex-col lg:gap-1.5 lg:overflow-x-visible lg:overflow-y-auto lg:p-1.5",
        )}
      >
        {links.map((link, index) => {
          const active = index === selected;
          const host = safeUrl(link.url)?.host;
          return (
            <li key={link.id} className="snap-center lg:snap-start">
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
                  if (!target) return;
                  markOpened(link.id);
                  openInNewTab(target);
                }}
                className={cn(
                  "group flex w-28 flex-col items-center gap-3 rounded-2xl outline-none transition-colors sm:w-32",
                  "lg:w-full lg:flex-row lg:gap-4 lg:p-2 lg:text-left",
                  active ? "lg:bg-muted" : "lg:hover:bg-muted/50",
                  // Foco: na linha inteira na coluna (desktop); só no bloco na fileira (celular)
                  "lg:focus-visible:ring-3 lg:focus-visible:ring-ring/50",
                )}
              >
                <span
                  className={cn(
                    "flex size-24 shrink-0 items-center justify-center rounded-2xl border text-2xl font-semibold tracking-tight transition-all duration-300 sm:size-28 motion-reduce:transition-none",
                    "lg:size-14 lg:rounded-xl lg:text-lg",
                    "group-focus-visible:ring-3 group-focus-visible:ring-ring/50 lg:group-focus-visible:ring-0",
                    active
                      ? "scale-110 border-link bg-primary text-primary-foreground shadow-lg shadow-primary/30 lg:scale-100"
                      : "border-border bg-card text-muted-foreground group-hover:border-link/50 group-hover:text-foreground",
                  )}
                >
                  {initials(link.name)}
                </span>
                <span className="flex min-w-0 max-w-full flex-col items-center lg:items-start">
                  <span
                    className={cn(
                      "max-w-full truncate text-sm transition-colors lg:text-base",
                      active ? "font-medium text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {link.name}
                  </span>
                  {host && <span className="hidden max-w-full truncate text-xs text-muted-foreground lg:block">{host}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* key: cada troca de plataforma reinicia a animação de entrada do destaque */}
      <PlatformSpotlight
        key={current.id}
        link={current}
        url={url}
        position={Math.min(selected, links.length - 1) + 1}
        total={links.length}
        onOpen={() => markOpened(current.id)}
      />
    </div>
  );
}

/** Destaque da plataforma selecionada: um card sobre o padrão, no canto de baixo. */
function PlatformSpotlight({
  link,
  url,
  position,
  total,
  onOpen,
}: {
  link: HubLink;
  url: URL | null;
  position: number;
  total: number;
  onOpen: () => void;
}) {
  const lastOpened = useLastOpened(link.id);

  return (
    <section
      aria-live="polite"
      className="flex w-full max-w-xl flex-col gap-5 rounded-2xl border bg-card/85 p-5 shadow-sm backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300 sm:p-6 lg:self-end lg:mb-4"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl border bg-muted text-lg font-semibold text-link">
          {initials(link.name)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{link.name}</h1>
          {url && (
            <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
              <Globe aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{url.host}</span>
            </p>
          )}
        </div>
        <span className="shrink-0 rounded-full border px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
          {position} of {total}
        </span>
      </div>

      <p className={cn("leading-relaxed", link.description ? "text-foreground/80" : "text-muted-foreground italic")}>
        {link.description ?? "No description yet."}
      </p>

      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        {url ? (
          <a href={url.href} target="_blank" rel="noopener noreferrer" onClick={onOpen} className={cn(buttonVariants(), "w-full sm:w-auto")}>
            Open {link.name}
            <ArrowUpRight aria-hidden="true" />
          </a>
        ) : (
          <p className="text-sm text-muted-foreground">This platform has no valid address. Ask an administrator to fix it.</p>
        )}
        <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:items-end">
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-3.5" />
            {lastOpened ? `Last opened ${timeAgo(lastOpened)}` : "Not opened from here yet"}
          </span>
          <span className="hidden sm:block">
            <span className="lg:hidden">
              <Kbd>←</Kbd> <Kbd>→</Kbd>
            </span>
            <span className="hidden lg:inline">
              <Kbd>↑</Kbd> <Kbd>↓</Kbd>
            </span>{" "}
            browse · <Kbd>Enter</Kbd> open in a new tab
          </span>
        </div>
      </div>
    </section>
  );
}

function Kbd({ children }: { children: string }) {
  return <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[0.7rem] text-foreground">{children}</kbd>;
}

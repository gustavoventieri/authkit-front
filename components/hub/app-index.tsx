"use client";

import { ArrowUpRight, Search, X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { PAGE_BLEED } from "@/components/layout/page-gutter";
import { emblemFor } from "@/lib/app-emblems";
import { initials, openInNewTab, safeUrl } from "@/lib/links";
import { markOpened, timeAgo, useLastOpened } from "@/lib/recent-opens";
import { cn } from "@/lib/utils";
import type { HubLink } from "@/types";

/** Atraso do hover: passar o mouse por cima da lista não troca o painel a cada item atravessado. */
const HOVER_DELAY_MS = 70;

type App = HubLink & { href: URL | null; port: string };

function toApp(link: HubLink): App {
  const href = safeUrl(link.url);
  // A porta identifica os apps locais; sem porta na URL, mostra o host
  return { ...link, href, port: href ? href.port || href.host : "" };
}

/**
 * Home: índice dos apps à esquerda e o palco do app selecionado à direita (embaixo, no celular).
 * Passar o mouse ou focar mostra o app no palco; clicar ou Enter abre em outra aba.
 */
export function AppIndex({ links }: { links: HubLink[] }) {
  const apps = links.map(toApp);
  const [selectedId, setSelectedId] = useState(apps[0].id);
  const [query, setQuery] = useState("");
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const needle = query.trim().toLowerCase();
  const found = apps.filter((app) => !needle || app.name.toLowerCase().includes(needle) || app.port.includes(needle));
  const current = apps.find((app) => app.id === selectedId) ?? apps[0];

  function clearHover() {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  }

  function open(app: App) {
    setSelectedId(app.id);
    if (!app.href) return;
    markOpened(app.id);
    openInNewTab(app.href);
  }

  function onQueryChange(value: string) {
    setQuery(value);
    // A busca já leva o palco para o primeiro resultado
    const term = value.trim().toLowerCase();
    const hit = term && apps.find((app) => app.name.toLowerCase().includes(term) || app.port.includes(term));
    if (hit) setSelectedId(hit.id);
  }


  // Teclado da home inteira (não só com foco na lista): setas, Home/End, Enter e "/"
  const onPageKey = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    const inSearch = target === searchRef.current;
    const inOtherField =
      !inSearch && !!target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
    if (inOtherField) return;
    // Com um menu ou diálogo aberto (ex.: o do avatar), as setas são dele
    if (target?.closest("[role=menu], [role=dialog], [role=listbox]")) return;

    if (event.key === "/" && !inSearch) {
      event.preventDefault();
      searchRef.current?.focus();
      return;
    }
    if (inSearch && event.key === "Escape" && query) {
      event.preventDefault();
      onQueryChange("");
      return;
    }
    if (event.key === "Enter" && (inSearch || !target || target === document.body)) {
      event.preventDefault();
      if (found.length) open(current);
      return;
    }

    const moves: Record<string, "next" | "prev" | "first" | "last"> = {
      ArrowDown: "next",
      ArrowUp: "prev",
      Home: "first",
      End: "last",
    };
    const move = moves[event.key];
    // Home/End dentro da busca continuam movendo o cursor do texto
    if (!move || !found.length || (inSearch && (move === "first" || move === "last"))) return;
    event.preventDefault();

    const index = found.findIndex((app) => app.id === current.id);
    const last = found.length - 1;
    let next: number;
    if (move === "first") next = 0;
    else if (move === "last") next = last;
    else if (index < 0) next = move === "next" ? 0 : last;
    // Tecla segurada para nas pontas; um toque isolado dá a volta
    else if (event.repeat) next = Math.min(Math.max(index + (move === "next" ? 1 : -1), 0), last);
    else next = (index + (move === "next" ? 1 : -1) + found.length) % found.length;

    const app = found[next];
    setSelectedId(app.id);
    const button = listRef.current?.querySelector<HTMLButtonElement>(`[data-app-id="${app.id}"]`);
    button?.scrollIntoView({ block: "nearest" });
    // Na busca o foco fica no campo (dá para continuar digitando); fora dela, vai para o item
    if (!inSearch) button?.focus({ preventScroll: true });
  });

  useEffect(() => {
    window.addEventListener("keydown", onPageKey);
    return () => window.removeEventListener("keydown", onPageKey);
  }, []);

  useEffect(() => {
    const timer = hoverTimer;
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    // Vai até as bordas da área logada e, no desktop, ocupa exatamente a altura da tela abaixo do cabeçalho
    <div className={cn("-my-6 flex flex-col sm:-my-8 lg:h-[calc(100dvh-4rem-1px)] lg:flex-row", PAGE_BLEED)}>
      <nav
        aria-label="Apps"
        // O emblema do item fica na mesma linha do logo (gutter da página menos o recuo do item)
        className="flex min-h-0 flex-col pt-5 pl-1 sm:pl-3 lg:w-[23rem] lg:shrink-0 xl:w-[25rem]"
      >
        <div className="relative mr-4 mb-3 ml-3 sm:mr-6">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-[1.125rem] -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={searchRef}
            type="search"
            aria-label="Find an app"
            aria-keyshortcuts="/"
            placeholder="Find by name or port"
            value={query}
            maxLength={100}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onQueryChange(event.target.value)}
            className={cn(
              "h-12 w-full rounded-xl border bg-card pr-12 pl-11 text-base text-foreground shadow-xs transition-[border-color,box-shadow] outline-none",
              "placeholder:text-muted-foreground hover:border-hub-field focus-visible:border-link focus-visible:ring-3 focus-visible:ring-link/20",
              "[&::-webkit-search-cancel-button]:appearance-none",
            )}
          />
          <div className="absolute inset-y-0 right-2 flex items-center">
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  onQueryChange("");
                  searchRef.current?.focus();
                }}
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-link/20 focus-visible:outline-none"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none hidden rounded-md border bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground lg:block">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* No desktop só a lista rola: a busca continua à vista */}
        <ul ref={listRef} className="flex flex-col pb-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:thin]">
          {found.map((app) => {
            const active = app.id === current.id;
            return (
              <li key={app.id}>
                <button
                  type="button"
                  aria-current={active}
                  data-app-id={app.id}
                  onClick={() => open(app)}
                  onFocus={() => setSelectedId(app.id)}
                  onMouseEnter={() => {
                    clearHover();
                    hoverTimer.current = setTimeout(() => setSelectedId(app.id), HOVER_DELAY_MS);
                  }}
                  onMouseLeave={clearHover}
                  className={cn(
                    "flex h-[3.375rem] w-full items-center gap-4 rounded-l-xl pr-6 pl-3 text-left transition-colors",
                    "focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-foreground",
                    active ? "bg-hub-tile text-hub-on" : "text-foreground hover:bg-muted/60",
                  )}
                >
                  <AppMark app={app} className={cn("size-[1.875rem] shrink-0", active ? "text-hub-on" : "text-link")} />
                  <span className="min-w-0 flex-1 truncate text-[1.3125rem] font-medium tracking-[-0.015em]">{app.name}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {found.length === 0 && (
          <p className="m-3 text-base leading-relaxed text-muted-foreground">
            No app matches “{query.trim()}”. Try a name or a port number.
          </p>
        )}
      </nav>

      <AppStage key={current.id} app={current} onOpen={() => open(current)} />
    </div>
  );
}

/** Palco do app selecionado: ladrilhos bordô, emblema grande, nome, descrição e o botão de abrir. */
function AppStage({ app, onOpen }: { app: App; onOpen: () => void }) {
  const lastOpened = useLastOpened(app.id);
  const emblem = emblemFor(app.name);

  return (
    <section
      aria-live="polite"
      aria-label={app.name}
      className="relative flex min-h-[35rem] min-w-0 flex-1 flex-col justify-between gap-10 overflow-hidden bg-hub-stage p-[clamp(1.75rem,4vw,3.5rem)] text-hub-on lg:h-full"
    >
      <TilePattern />

      <div className="relative flex justify-end motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
        {emblem ? (
          <svg aria-hidden="true" viewBox="0 0 96 96" className="h-auto w-[min(25rem,64%)] fill-hub-mark">
            <path d={emblem.a} fillRule="evenodd" />
            {emblem.b && <path d={emblem.b} className="fill-hub-mark-2" />}
          </svg>
        ) : (
          <span aria-hidden="true" className="text-[clamp(6rem,18vw,16rem)] leading-none font-semibold tracking-[-0.06em] text-hub-mark">
            {initials(app.name)}
          </span>
        )}
      </div>

      <div className="relative flex flex-wrap items-end justify-between gap-x-10 gap-y-7 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
        <div className="min-w-0">
          <h1 className="mb-4 -ml-[0.05em] text-[clamp(2.75rem,6vw,5.5rem)] leading-none font-semibold tracking-[-0.05em] break-words">
            {app.name}
          </h1>
          {app.description && <p className="max-w-[36ch] text-lg leading-snug text-hub-on-soft sm:text-xl">{app.description}</p>}
        </div>

        <div className="flex flex-col gap-3">
          {app.href ? (
            <button
              type="button"
              onClick={onOpen}
              className="flex h-15 items-center justify-between gap-7 rounded-xl bg-hub-cta px-6 text-[1.1875rem] font-semibold whitespace-nowrap text-hub-cta-ink transition-opacity hover:opacity-90 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-hub-on"
            >
              <span>Open {app.name}</span>
              <ArrowUpRight aria-hidden="true" className="size-5" strokeWidth={2.4} />
            </button>
          ) : (
            <p className="max-w-[28ch] text-[0.9375rem] text-hub-on-soft">
              This app has no valid address. Ask an administrator to fix it.
            </p>
          )}
          <p className="text-[0.9375rem] text-hub-on-soft">
            {app.href && (
              <>
                {app.href.host}
                <br />
              </>
            )}
            {lastOpened ? `Last opened ${timeAgo(lastOpened)}` : "Not opened from here yet"}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Emblema do app em tamanho de ícone; sem emblema, as iniciais. */
function AppMark({ app, className }: { app: App; className?: string }) {
  const emblem = emblemFor(app.name);
  if (!emblem) {
    return (
      <span aria-hidden="true" className={cn("flex items-center justify-center text-sm font-semibold", className)}>
        {initials(app.name)}
      </span>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 96 96" className={cn("fill-current", className)}>
      <path d={emblem.a} fillRule="evenodd" />
      {emblem.b && <path d={emblem.b} fillOpacity={0.5} />}
    </svg>
  );
}

/** Quartos de círculo em ladrilhos de 256px, no tom mais escuro do palco. */
function TilePattern() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-hub-tile">
      <defs>
        <pattern id="hub-stage-tiles" width="256" height="256" patternUnits="userSpaceOnUse">
          <path
            fill="currentColor"
            d="M0 0H128A128 128 0 0 1 0 128ZM256 0V128A128 128 0 0 1 128 0ZM128 128H256A128 128 0 0 1 128 256ZM0 256V128A128 128 0 0 1 128 256Z"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hub-stage-tiles)" />
    </svg>
  );
}

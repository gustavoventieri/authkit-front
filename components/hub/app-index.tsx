"use client";

import { ArrowUpRight, Search, X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import { PAGE_BLEED } from "@/components/layout/page-gutter";
import { emblemFor } from "@/lib/app-emblems";
import { initials, openInNewTab, safeUrl } from "@/lib/links";
import { markOpened, timeAgo, useLastOpened, useRecentOpens } from "@/lib/recent-opens";
import { cn } from "@/lib/utils";
import type { HubLink } from "@/types";

/** Atraso do hover: passar o mouse por cima da lista não troca o painel a cada item atravessado. */
const HOVER_DELAY_MS = 70;

/** Quantos apps aparecem em "Recently opened", no pé da lista. */
const RECENT_LIMIT = 3;

type App = HubLink & { href: URL | null };

function toApp(link: HubLink): App {
  const href = safeUrl(link.url);
  return { ...link, href };
}

/** Busca por nome ou pela tag (palavra para lembrar o que é o app). */
function matches(app: App, term: string) {
  return app.name.toLowerCase().includes(term) || (app.tag?.toLowerCase().includes(term) ?? false);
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
  const found = apps.filter((app) => !needle || matches(app, needle));
  const current = apps.find((app) => app.id === selectedId) ?? apps[0];
  const opens = useRecentOpens();
  const recent = opens
    .map(([id, at]) => ({ app: apps.find((app) => app.id === id), at }))
    .filter((entry): entry is { app: App; at: number } => entry.app !== undefined)
    .slice(0, RECENT_LIMIT);

  function clearHover() {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  }

  /** Passar o mouse (com atraso) ou focar mostra o app no palco. */
  function previewOn(app: App) {
    return {
      onFocus: () => setSelectedId(app.id),
      onMouseEnter: () => {
        clearHover();
        hoverTimer.current = setTimeout(() => setSelectedId(app.id), HOVER_DELAY_MS);
      },
      onMouseLeave: clearHover,
    };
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
    const hit = term && apps.find((app) => matches(app, term));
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
        className="flex min-h-0 flex-col px-4 pt-5 sm:px-6 lg:w-[23rem] lg:shrink-0 xl:w-[25rem]"
      >
        <div className="relative mb-2">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={searchRef}
            type="search"
            aria-label="Find an app"
            aria-keyshortcuts="/"
            placeholder="Find an app"
            value={query}
            maxLength={100}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onQueryChange(event.target.value)}
            className={cn(
              "h-11 w-full rounded-lg border bg-card pr-11 pl-10 text-base text-foreground transition-[border-color,box-shadow] outline-none",
              "placeholder:text-muted-foreground hover:border-hub-field focus-visible:border-link focus-visible:ring-3 focus-visible:ring-link/20",
              "[&::-webkit-search-cancel-button]:appearance-none",
            )}
          />
          <div className="absolute inset-y-0 right-1.5 flex items-center">
            {query && (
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
            )}
          </div>
        </div>

        {/* No desktop só a lista rola: a busca continua à vista */}
        <ul ref={listRef} className="-mx-1 flex flex-col gap-1 px-1 pt-1 pb-6 lg:min-h-0 lg:scroll-py-1 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {found.map((app) => {
            const active = app.id === current.id;
            return (
              <li key={app.id}>
                <button
                  type="button"
                  aria-current={active}
                  data-app-id={app.id}
                  onClick={() => open(app)}
                  {...previewOn(app)}
                  className={cn(
                    "flex h-12 w-full items-center gap-3.5 rounded-lg px-3 text-left transition-colors",
                    // Sem contorno de foco: focar um item já o seleciona, então o fundo vermelho mostra onde o foco está
                    "outline-none",
                    active ? "bg-hub-tile font-medium text-hub-on" : "text-foreground hover:bg-muted/60",
                  )}
                >
                  <AppMark app={app} className={cn("size-7 shrink-0", active ? "text-hub-on" : "text-link")} />
                  <span className="min-w-0 flex-1 truncate text-base">{app.name}</span>
                  {app.tag && (
                    <span className={cn("shrink-0 text-sm font-normal", active ? "text-hub-on-soft" : "text-muted-foreground")}>
                      {app.tag}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {found.length === 0 && (
          <p className="m-3 text-base leading-relaxed text-muted-foreground">
            No app matches “{query.trim()}”. Try its name or its tag.
          </p>
        )}

        {recent.length > 0 && (
          <section aria-labelledby="recently-opened" className="shrink-0 border-t pt-3 pb-5">
            <h2 id="recently-opened" className="mb-1 px-3 text-xs font-semibold tracking-wider text-foreground/60 uppercase">
              Recently opened
            </h2>
            <ul className="flex flex-col">
              {recent.map(({ app, at }) => (
                <li key={app.id}>
                  <button
                    type="button"
                    onClick={() => open(app)}
                    {...previewOn(app)}
                    className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted/60"
                  >
                    <AppMark app={app} className="size-5 shrink-0 text-link" />
                    <span className="min-w-0 flex-1 truncate">{app.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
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
      // Só no desktop: no celular fica só a lista, e tocar num app já abre ele
      className="relative hidden min-w-0 flex-1 flex-col justify-between gap-10 overflow-hidden bg-hub-stage p-10 text-hub-on lg:flex lg:h-full xl:p-14"
    >
      <ShapeField seed={app.id} />
      {/* Brilho suave atrás do emblema */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 size-[44rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--hub-mark)_16%,transparent),transparent)]"
      />

      <div className="relative flex justify-end motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-90 motion-safe:spin-in-6 motion-safe:duration-500">
        {emblem ? (
          <svg aria-hidden="true" viewBox="0 0 96 96" className="h-auto w-[min(25rem,64%)] fill-hub-mark">
            <path d={emblem.a} fillRule="evenodd" />
            {emblem.b && <path d={emblem.b} className="fill-hub-mark-2" />}
          </svg>
        ) : (
          <span aria-hidden="true" className="text-[12rem] leading-none font-semibold tracking-tight text-hub-mark">
            {initials(app.name)}
          </span>
        )}
      </div>

      <div className="relative flex flex-wrap items-end justify-between gap-x-10 gap-y-7 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
        <div className="min-w-0">
          <h1 className="mb-3 text-5xl leading-none font-semibold tracking-tight break-words xl:text-6xl 2xl:text-7xl">
            {app.name}
          </h1>
          {app.description && <p className="max-w-[36ch] text-lg leading-snug text-hub-on-soft sm:text-xl">{app.description}</p>}
        </div>

        <div className="flex flex-col gap-3">
          {app.href ? (
            <button
              type="button"
              onClick={onOpen}
              className="flex h-14 items-center justify-between gap-7 rounded-xl bg-hub-cta px-6 text-lg font-semibold whitespace-nowrap text-hub-cta-ink transition-opacity hover:opacity-90 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-hub-on"
            >
              <span>Open {app.name}</span>
              <ArrowUpRight aria-hidden="true" className="size-5" strokeWidth={2.4} />
            </button>
          ) : (
            <p className="max-w-[28ch] text-sm text-hub-on-soft">
              This app has no valid address. Ask an administrator to fix it.
            </p>
          )}
          <p className="text-sm text-hub-on-soft">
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

/**
 * Formas do fundo do palco, numa caixa de 100×100: várias diferentes, misturadas, no tom mais escuro do palco.
 * Algumas são vazadas (evenodd).
 */
const SHAPES = [
  "M0 50a50 50 0 1 0 100 0a50 50 0 1 0-100 0Z", // círculo
  "M0 50a50 50 0 1 0 100 0a50 50 0 1 0-100 0ZM24 50a26 26 0 1 0 52 0a26 26 0 1 0-52 0Z", // anel
  "M0 75A50 50 0 0 1 100 75Z", // meia-lua
  "M0 0H100A100 100 0 0 1 0 100Z", // quarto de círculo
  "M50 4L100 96H0Z", // triângulo
  "M50 0L100 50L50 100L0 50Z", // losango
  "M12 100V50A38 38 0 0 1 88 50V100H66V50A16 16 0 0 0 34 50V100Z", // arco
  "M0 100A100 100 0 0 1 100 0A100 100 0 0 1 0 100Z", // folha
  "M36 0H64V36H100V64H64V100H36V64H0V36H36Z", // cruz
  "M0 0H100V100H0ZM30 30V70H70V30Z", // moldura
];

/** Gerador pseudoaleatório com semente: o mesmo app sempre monta o mesmo arranjo. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLUMNS = 8;
const ROWS = 5;
const CELL = 150;

type Shape = { x: number; y: number; size: number; rotate: number; d: string; soft: boolean; delay: number; float: number; duration: number };

function composeShapes(seed: number): Shape[] {
  const random = seeded(seed * 9973 + 17);
  const shapes: Shape[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      if (random() > 0.58) continue; // deixa respiros entre as formas
      const size = CELL * (0.55 + random() * 0.75);
      shapes.push({
        x: column * CELL + (CELL - size) / 2 + (random() - 0.5) * 40,
        y: row * CELL + (CELL - size) / 2 + (random() - 0.5) * 40,
        size,
        rotate: [0, 90, 180, 270][Math.floor(random() * 4)],
        d: SHAPES[Math.floor(random() * SHAPES.length)],
        soft: random() < 0.3,
        // A onda de entrada atravessa o palco na diagonal
        delay: (row + column) * 45,
        float: 4 + random() * 8,
        duration: 6 + random() * 7,
      });
    }
  }
  return shapes;
}

/** Fundo do palco: um arranjo de formas diferentes para cada app, que entra em onda e flutua devagar. */
function ShapeField({ seed }: { seed: number }) {
  const shapes = composeShapes(seed);
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${COLUMNS * CELL} ${ROWS * CELL}`}
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 size-full text-hub-tile"
    >
      {shapes.map((shape, index) => (
        // Posição e tamanho no atributo; as animações (CSS) ficam em elementos sem transform próprio
        <g key={index} transform={`translate(${shape.x} ${shape.y}) scale(${shape.size / 100})`}>
          <g className="hub-shape-in" style={{ animationDelay: `${shape.delay}ms` }}>
            <g transform={`rotate(${shape.rotate} 50 50)`}>
              <path
                d={shape.d}
                fillRule="evenodd"
                fill="currentColor"
                opacity={shape.soft ? 0.55 : 1}
                className="hub-float"
                style={{ "--float": `${shape.float}px`, "--float-duration": `${shape.duration}s` } as CSSProperties}
              />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}

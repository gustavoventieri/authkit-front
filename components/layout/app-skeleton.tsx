import { HubSkeleton } from "@/components/hub/hub-skeleton";
import { PAGE_GUTTER } from "@/components/layout/page-gutter";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/** Cabeçalho e tela inicial (hub) enquanto o usuário carrega: mesmo formato, sem salto ao terminar. */
export function AppSkeleton() {
  return (
    <output className="block" aria-live="polite">
      <span className="sr-only">Loading your account…</span>
      <div className="border-b border-border/60">
        <div className={cn("flex h-16 w-full items-center justify-between gap-4", PAGE_GUTTER)}>
          {/* Espaço do logo (ainda sem imagem) */}
          <div className="h-10 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="size-10 rounded-lg" />
            <Skeleton className="size-10 rounded-full" />
          </div>
        </div>
      </div>
      <div className={cn("flex w-full flex-col gap-10 py-10", PAGE_GUTTER)}>
        <Skeleton className="h-4 w-40" />
        <HubSkeleton />
      </div>
    </output>
  );
}

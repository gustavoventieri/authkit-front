import { HubSkeleton } from "@/components/hub/hub-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/** Cabeçalho e tela inicial (hub) enquanto o usuário carrega: mesmo formato, sem salto ao terminar. */
export function AppSkeleton() {
  return (
    <output className="block" aria-live="polite">
      <span className="sr-only">Loading your account…</span>
      <div className="border-b bg-card">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
          {/* Espaço do logo (ainda sem imagem) */}
          <div className="h-10 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="size-10 rounded-lg" />
            <Skeleton className="hidden h-4 w-24 sm:block" />
            <Skeleton className="h-8 w-22 rounded-lg" />
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-10">
        <Skeleton className="h-4 w-40" />
        <HubSkeleton />
      </div>
    </output>
  );
}

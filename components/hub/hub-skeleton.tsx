import { Skeleton } from "@/components/ui/skeleton";

/** Mesmo formato da tela pronta: coluna (desktop) ou fileira (celular) e destaque. */
export function HubSkeleton() {
  return (
    <output className="flex flex-col gap-6 lg:grid lg:h-[calc(100dvh-8.5rem)] lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12" aria-live="polite">
      <span className="sr-only">Loading your platforms…</span>
      <div className="flex gap-4 overflow-hidden py-3 lg:flex-col lg:gap-1.5 lg:py-1">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex shrink-0 flex-col items-center gap-3 lg:flex-row lg:gap-4 lg:p-2">
            <Skeleton className="size-24 rounded-2xl sm:size-28 lg:size-14 lg:rounded-xl" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-16 lg:w-28" />
              <Skeleton className="hidden h-3 w-24 lg:block" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex w-full max-w-xl flex-col gap-5 rounded-2xl border bg-card/60 p-5 sm:p-6 lg:mb-4 lg:self-end">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-xl" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        </div>
        <Skeleton className="h-4 w-full max-w-sm" />
        <div className="flex items-center justify-between border-t pt-4">
          <Skeleton className="h-9 w-36 rounded-lg" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>
    </output>
  );
}

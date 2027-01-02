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
      <div className="flex flex-col gap-4 lg:self-end lg:pb-4">
        <Skeleton className="h-10 w-72 max-w-full lg:h-14" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-5 w-[28rem] max-w-full" />
        <Skeleton className="mt-2 h-11 w-40 rounded-lg" />
      </div>
    </output>
  );
}

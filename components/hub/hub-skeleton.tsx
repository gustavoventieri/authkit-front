import { Skeleton } from "@/components/ui/skeleton";

/** Mesmo formato da tela pronta: fileira de blocos e destaque (a saudação fica fora, já com o nome). */
export function HubSkeleton() {
  return (
    <output className="flex flex-col gap-10" aria-live="polite">
      <span className="sr-only">Loading your platforms…</span>
      <div className="flex gap-4 overflow-hidden py-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex shrink-0 flex-col items-center gap-3">
            <Skeleton className="size-24 rounded-2xl sm:size-28" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-[28rem] max-w-full" />
        <Skeleton className="mt-2 h-11 w-40 rounded-lg" />
      </div>
    </output>
  );
}

import { PAGE_BLEED } from "@/components/layout/page-gutter";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Mesmo formato da home pronta: busca e lista à esquerda, palco à direita (embaixo, no celular). */
export function HubSkeleton() {
  return (
    <output
      aria-live="polite"
      className={cn("-my-6 flex flex-col sm:-my-8 lg:h-[calc(100dvh-4rem-1px)] lg:flex-row", PAGE_BLEED)}
    >
      <span className="sr-only">Loading your apps…</span>
      <div className="flex flex-col gap-2 py-5 pr-6 pl-4 sm:pl-6 lg:w-[23rem] lg:shrink-0 xl:w-[25rem]">
        <Skeleton className="mb-3 h-12 w-full rounded-xl" />
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="flex h-[3.375rem] items-center gap-4">
            <Skeleton className="size-[1.875rem] rounded-md" />
            <Skeleton className="h-5 flex-1" />
            <Skeleton className="h-4 w-10" />
          </div>
        ))}
      </div>
      <div className="min-h-[35rem] flex-1 bg-hub-stage lg:h-full" />
    </output>
  );
}

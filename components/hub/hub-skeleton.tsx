import { Skeleton } from "@/components/ui/skeleton";

/** Mesmo formato da home pronta: busca e lista à esquerda, palco à direita (embaixo, no celular). */
export function HubSkeleton() {
  return (
    <output
      aria-live="polite"
      className="-mx-4 -my-6 flex flex-col sm:-mx-8 sm:-my-8 lg:-mx-10 lg:min-h-[calc(100dvh-4rem-1px)] lg:flex-row xl:-mx-14"
    >
      <span className="sr-only">Loading your apps…</span>
      <div className="flex flex-col gap-2 py-6 pr-6 pl-4 sm:pl-8 lg:w-[23rem] lg:shrink-0 lg:pl-10 xl:w-[25rem] xl:pl-14">
        <Skeleton className="mb-4 h-10 w-full" />
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="flex h-[3.375rem] items-center gap-4">
            <Skeleton className="size-[1.875rem] rounded-md" />
            <Skeleton className="h-5 flex-1" />
            <Skeleton className="h-4 w-10" />
          </div>
        ))}
      </div>
      <div className="min-h-[35rem] flex-1 bg-hub-stage lg:h-[calc(100dvh-4rem-1px)]" />
    </output>
  );
}

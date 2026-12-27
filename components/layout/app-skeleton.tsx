import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Cabeçalho e conteúdo da área logada enquanto o usuário carrega: mesmo formato, sem salto ao terminar. */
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
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <Card>
          <CardHeader className="gap-2">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-[auto_1fr] sm:gap-x-6">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-12" />
          </CardContent>
        </Card>
      </div>
    </output>
  );
}

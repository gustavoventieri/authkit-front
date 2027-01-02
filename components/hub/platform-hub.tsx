"use client";

import { LayoutGrid, Plus, RotateCw } from "lucide-react";
import Link from "next/link";
import { AppIndex } from "@/components/hub/app-index";
import { HubSkeleton } from "@/components/hub/hub-skeleton";
import { FormAlert } from "@/components/shared/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/app";
import { useHub } from "@/hooks/hub/use-hub";
import { getErrorMessage } from "@/lib/api-messages";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/providers/auth-provider";

/** Tela inicial: o índice dos apps com o palco do selecionado, ou os estados de carregamento, erro e vazio. */
export function PlatformHub() {
  const hub = useHub();

  return (
    <>
      {hub.isPending ? (
        <HubSkeleton />
      ) : hub.error ? (
        <div className="flex max-w-md flex-col items-start gap-4">
          <FormAlert message={getErrorMessage(hub.error)} />
          <Button variant="outline" onClick={() => hub.refetch()} disabled={hub.isFetching}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : hub.data.length === 0 ? (
        <EmptyHub onRefresh={() => hub.refetch()} refreshing={hub.isFetching} />
      ) : (
        <AppIndex links={hub.data} />
      )}
    </>
  );
}

/**
 * Hub sem plataformas, no mesmo formato do hub cheio: a coluna com blocos vazios tracejados e a mensagem
 * no lugar do destaque. O admin já vai direto para Links; os outros podem verificar de novo.
 */
function EmptyHub({ onRefresh, refreshing }: { onRefresh: () => void; refreshing: boolean }) {
  const { isAdmin } = useCurrentUser();

  return (
    <div className="flex flex-col gap-8 lg:grid lg:h-[calc(100dvh-8.5rem)] lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12">
      <ul aria-hidden="true" className="flex gap-4 overflow-hidden py-3 lg:flex-col lg:gap-1.5 lg:py-1">
        {[1, 0.7, 0.45, 0.25].map((opacity) => (
          <li key={opacity} style={{ opacity }} className="flex shrink-0 flex-col items-center gap-3 lg:flex-row lg:gap-4 lg:p-2">
            <span className="size-24 rounded-2xl border-2 border-dashed border-border sm:size-28 lg:size-14 lg:rounded-xl" />
            <span className="flex flex-col gap-1.5">
              <span className="h-3 w-16 rounded-full bg-muted lg:w-28" />
              <span className="hidden h-2.5 w-20 rounded-full bg-muted/70 lg:block" />
            </span>
          </li>
        ))}
      </ul>

      <section className="flex max-w-xl flex-col gap-3 lg:self-end lg:pb-4">
        <span className="flex size-12 items-center justify-center rounded-xl bg-muted text-link">
          <LayoutGrid aria-hidden="true" className="size-6" />
        </span>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">No platforms yet</h1>
        <p className="leading-relaxed text-muted-foreground">
          {isAdmin
            ? "Add the platforms your team uses and choose who sees each one. They'll show up here."
            : "When an administrator gives you access to a platform, it will show up here."}
        </p>
        <div className="mt-2">
          {isAdmin ? (
            <Link href={routes.settingsLinks} className={buttonVariants({ size: "lg" })}>
              <Plus aria-hidden="true" />
              Add a platform
            </Link>
          ) : (
            <Button variant="outline" size="lg" onClick={onRefresh} disabled={refreshing}>
              <RotateCw aria-hidden="true" className={cn(refreshing && "animate-spin")} />
              Check again
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}

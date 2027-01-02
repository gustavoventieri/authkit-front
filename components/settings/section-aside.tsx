import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Seção com painel de contexto: conteúdo numa largura de leitura e, ao lado (telas largas) ou abaixo,
 * um painel que explica a seção e sugere o próximo passo.
 */
const COLUMNS = {
  // Listas (ex.: Sessions)
  wide: "xl:grid-cols-[minmax(0,48rem)_20rem]",
  // Formulários (ex.: Password): o painel fica colado ao formulário
  narrow: "xl:grid-cols-[minmax(0,36rem)_20rem]",
};

export function SectionWithAside({
  children,
  aside,
  width = "wide",
}: {
  children: ReactNode;
  aside: ReactNode;
  width?: keyof typeof COLUMNS;
}) {
  return (
    <div className={cn("grid items-start gap-8 xl:gap-10", COLUMNS[width])}>
      <div className="min-w-0">{children}</div>
      <aside className="flex flex-col gap-4 xl:sticky xl:top-10">{aside}</aside>
    </div>
  );
}

export function AsideCard({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-link">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <h3 className="font-medium">{title}</h3>
      </div>
      <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

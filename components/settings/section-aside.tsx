import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Seção com painel de contexto: conteúdo numa largura de leitura e, ao lado (telas largas) ou abaixo,
 * um painel que explica a seção e sugere o próximo passo.
 */
/** O conteúdo ocupa todo o espaço até o painel, encostado na margem direita. Abaixo de xl o painel some: empilhado, só empurraria o conteúdo. */
export function SectionWithAside({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-8">
      <div className="min-w-0">{children}</div>
      <aside className="hidden flex-col gap-4 xl:sticky xl:top-8 xl:flex">{aside}</aside>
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

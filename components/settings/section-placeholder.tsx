import { allSettingsSections } from "@/components/settings/settings-sections";

/** Cabeçalho da seção enquanto a tela dela não existe. */
export function SectionPlaceholder({ href }: { href: string }) {
  const section = allSettingsSections.find((item) => item.href === href);
  if (!section) return null;
  const Icon = section.icon;

  return (
    <section className="flex flex-col gap-6">
      <SectionHeader title={section.title} description={section.description} />
      <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-6">
        <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-link">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm text-muted-foreground">This section is on its way.</p>
      </div>
    </section>
  );
}

export function SectionHeader({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </header>
  );
}

import { adminSections } from "@/components/admin/admin-sections";

/** Cabeçalho da seção enquanto a tela dela não existe. */
export function AdminSectionPlaceholder({ href }: { href: string }) {
  const section = adminSections.find((item) => item.href === href);
  if (!section) return null;
  const Icon = section.icon;

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight">{section.title}</h2>
        <p className="text-muted-foreground">{section.description}</p>
      </header>
      <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-8">
        <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-link">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm text-muted-foreground">This section is on its way.</p>
      </div>
    </section>
  );
}

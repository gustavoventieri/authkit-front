import { Logo } from "@/components/brand/logo";
import { AuthBrandPanel } from "@/components/layout/auth-brand-panel";
import { ThemeToggle } from "@/components/shared/theme-toggle";

/**
 * No desktop, painel e card ficam na mesma linha central da grade (1fr auto 1fr): o card estica
 * até a altura do texto do painel e os dois ficam alinhados.
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-[1fr_auto_1fr]">
      <div aria-hidden="true" className="relative hidden overflow-hidden border-r bg-card lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:block">
        <div className="absolute -top-32 -left-32 size-96 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <header className="flex items-center justify-between px-4 pt-6 sm:px-8 lg:col-start-1 lg:row-start-1 lg:items-start lg:self-start lg:px-10 lg:pt-10 xl:px-14">
        <Logo className="relative" />
        <ThemeToggle className="lg:hidden" />
      </header>
      <ThemeToggle className="absolute top-6 right-6 hidden lg:inline-flex" />

      <AuthBrandPanel className="relative hidden flex-col px-10 lg:col-start-1 lg:row-start-2 lg:flex xl:px-14" />

      <main className="flex justify-center px-4 pt-8 pb-10 sm:items-center sm:px-8 lg:col-start-2 lg:row-start-2 lg:py-0">
        <div className="w-full max-w-md lg:h-full">{children}</div>
      </main>
    </div>
  );
}

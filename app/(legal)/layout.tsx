import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { AuthPatternArcs } from "@/components/layout/auth-pattern-arcs";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { appConfig, routes } from "@/config/app";

/**
 * Texto numa coluna central sólida; o padrão do login aparece nas laterais e fica parado ao rolar.
 * A rolagem fica num contêiner transparente (não na página): assim a barra passa por cima do padrão,
 * sem a faixa lisa que o navegador reserva para a barra da página.
 */
export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative h-dvh overflow-y-auto [scrollbar-width:thin]">
      <AuthPatternArcs className="fixed inset-0 hidden size-full opacity-20 md:block dark:opacity-30" />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-10 bg-background px-4 py-8 sm:px-10 md:border-x">
        <header className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
        <footer className="flex flex-col gap-4 border-t pt-6 text-sm">
          <Link href={routes.signIn} className="w-fit font-medium text-link underline underline-offset-4 hover:decoration-2">
            Back to sign in
          </Link>
          <p className="text-xs text-muted-foreground">
            © {appConfig.copyrightYear} {appConfig.copyrightHolder}. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}

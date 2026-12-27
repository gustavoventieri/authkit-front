import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { AuthPatternArcs } from "@/components/layout/auth-pattern-arcs";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { appConfig, routes } from "@/config/app";

/**
 * O texto fica numa "folha" sobre o padrão do login: margem em volta, cabeçalho fixo e rolagem só dentro dela.
 * No celular a folha ocupa a tela toda.
 */
export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex h-dvh items-center justify-center md:p-8">
      {/* Sem receber cliques, para não cobrir a barra de rolagem da folha */}
      <AuthPatternArcs className="pointer-events-none fixed inset-0 hidden size-full opacity-20 md:block dark:opacity-30" />
      <div className="relative flex size-full max-w-3xl flex-col overflow-hidden bg-background md:rounded-2xl md:border md:bg-card md:shadow-lg">
        <header className="flex items-center justify-between border-b px-4 py-3 sm:px-10">
          <Logo />
          <ThemeToggle />
        </header>
        <div className="flex flex-1 flex-col gap-10 overflow-y-auto px-4 py-8 sm:px-10">
          <main className="flex flex-col">{children}</main>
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
    </div>
  );
}

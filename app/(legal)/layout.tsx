import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { AuthPatternArcs } from "@/components/layout/auth-pattern-arcs";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { appConfig, routes } from "@/config/app";

/**
 * O texto fica numa "folha" sobre o padrão do login: margem em volta, cabeçalho fixo e rolagem só dentro dela.
 * No celular a folha tem uma margem menor, mas o padrão continua aparecendo em volta.
 */
export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex h-dvh items-center justify-center p-3 sm:p-6 md:p-8">
      {/* Sem receber cliques, para não cobrir a barra de rolagem da folha */}
      <AuthPatternArcs className="pointer-events-none fixed inset-0 size-full opacity-20 dark:opacity-30" />
      <div className="relative flex size-full max-w-3xl flex-col overflow-hidden rounded-2xl border bg-card shadow-lg">
        <header className="grid grid-cols-[1fr_auto_1fr] items-center border-b px-4 py-3 sm:px-8">
          <Link
            href={routes.signIn}
            aria-label="Back to sign in"
            title="Back to sign in"
            className={buttonVariants({ variant: "ghost", size: "icon", className: "text-link hover:text-link" })}
          >
            <ArrowLeft aria-hidden="true" />
          </Link>
          <Logo />
          <ThemeToggle className="justify-self-end" />
        </header>
        <div className="flex flex-1 flex-col gap-10 overflow-y-auto px-4 py-8 sm:px-10">
          <main className="flex flex-col">{children}</main>
          <footer className="border-t pt-6 text-center text-xs text-muted-foreground">
            © {appConfig.copyrightYear} {appConfig.copyrightHolder}. All rights reserved.
          </footer>
        </div>
      </div>
    </div>
  );
}

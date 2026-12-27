import { Logo } from "@/components/brand/logo";
import { AuthBrandPanel } from "@/components/layout/auth-brand-panel";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <AuthBrandPanel />
      <main className="relative flex flex-col items-center px-4 pt-6 pb-10 sm:justify-center sm:px-8 sm:py-16">
        <div className="mb-8 flex w-full max-w-sm items-center justify-between sm:absolute sm:top-6 sm:right-6 sm:mb-0 sm:w-auto">
          <Logo className="lg:hidden sm:hidden" />
          <ThemeToggle />
        </div>
        <Logo className="mb-8 hidden sm:inline-flex lg:hidden" />
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}

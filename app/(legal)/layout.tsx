import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { routes } from "@/config/app";

export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-10 px-4 py-8 sm:px-8">
      <header className="flex items-center justify-between">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 flex-col gap-4">{children}</main>
      <footer className="text-sm">
        <Link href={routes.signIn} className="font-medium text-link underline underline-offset-4 hover:decoration-2">
          Back to sign in
        </Link>
      </footer>
    </div>
  );
}

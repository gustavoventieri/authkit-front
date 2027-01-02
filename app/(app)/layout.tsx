import { AppBackdrop } from "@/components/layout/app-backdrop";
import { AppHeader } from "@/components/layout/app-header";
import { PAGE_GUTTER } from "@/components/layout/page-gutter";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/providers/auth-provider";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthProvider>
      <AppBackdrop />
      <AppHeader />
      <main className={cn("w-full flex-1 py-6 sm:py-8", PAGE_GUTTER)}>{children}</main>
    </AuthProvider>
  );
}

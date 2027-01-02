import { AppHeader } from "@/components/layout/app-header";
import { PAGE_GUTTER } from "@/components/layout/page-gutter";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/providers/auth-provider";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthProvider>
      <AppHeader />
      <main className={cn("w-full flex-1 py-10", PAGE_GUTTER)}>{children}</main>
    </AuthProvider>
  );
}

import { AppHeader } from "@/components/layout/app-header";
import { AuthProvider } from "@/providers/auth-provider";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthProvider>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
    </AuthProvider>
  );
}

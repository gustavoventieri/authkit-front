import { AuthShell } from "@/components/layout/auth-shell";

export default function FormLeftLayout({ children }: LayoutProps<"/">) {
  return <AuthShell reverse>{children}</AuthShell>;
}
